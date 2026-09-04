import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client with service role for bypassing RLS
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Somente administradores autenticados podem processar saques
    const authHeader = req.headers.get('Authorization') ?? '';
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401,
      });
    }
    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401,
      });
    }
    const { data: isAdmin } = await supabase.rpc('is_admin', { _user_id: userData.user.id });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403,
      });
    }

    const { withdrawal_id, status } = await req.json();
    if (typeof withdrawal_id !== 'string' || !['pending', 'completed', 'failed'].includes(status)) {
      return new Response(JSON.stringify({ error: 'Invalid payload' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
      });
    }

    console.log('Processing withdrawal:', { withdrawal_id, status });

    // Update withdrawal status
    const { data: withdrawal, error: withdrawalError } = await supabase
      .from('creator_withdrawals')
      .update({ 
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', withdrawal_id)
      .select('user_id, amount_cents, status')
      .single();

    if (withdrawalError) {
      console.error('Withdrawal update error:', withdrawalError);
      throw withdrawalError;
    }

    // If withdrawal failed, return money to available balance
    if (status === 'failed') {
      // Get current balance first
      const { data: currentBalance, error: getBalanceError } = await supabase
        .from('creator_balances')
        .select('available_balance_cents, pending_balance_cents')
        .eq('user_id', withdrawal.user_id)
        .single();

      if (getBalanceError) throw getBalanceError;

      const { error: balanceError } = await supabase
        .from('creator_balances')
        .update({
          available_balance_cents: currentBalance.available_balance_cents + withdrawal.amount_cents,
          pending_balance_cents: currentBalance.pending_balance_cents - withdrawal.amount_cents,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', withdrawal.user_id);

      if (balanceError) {
        console.error('Balance update error:', balanceError);
        throw balanceError;
      }
    }

    // If withdrawal completed, remove from pending balance
    if (status === 'completed') {
      // Get current balance first
      const { data: currentBalance, error: getBalanceError } = await supabase
        .from('creator_balances')
        .select('pending_balance_cents')
        .eq('user_id', withdrawal.user_id)
        .single();

      if (getBalanceError) throw getBalanceError;

      const { error: balanceError } = await supabase
        .from('creator_balances')
        .update({
          pending_balance_cents: currentBalance.pending_balance_cents - withdrawal.amount_cents,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', withdrawal.user_id);

      if (balanceError) {
        console.error('Balance update error:', balanceError);
        throw balanceError;
      }
    }

    return new Response(JSON.stringify({
      success: true,
      withdrawal_id,
      status
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Erro interno do servidor' 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});