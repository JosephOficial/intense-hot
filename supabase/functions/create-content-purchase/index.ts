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
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Get authenticated user
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError || !userData.user) {
      throw new Error('User not authenticated');
    }

    const { creator_id, amount_cents } = await req.json();

    if (!creator_id || !amount_cents) {
      throw new Error('Missing required parameters');
    }

    // Calculate revenue split (60% creator, 40% app)
    const creatorShare = Math.floor(amount_cents * 0.6);
    const appShare = amount_cents - creatorShare;

    // Check if user already purchased this creator's content
    const { data: existingPurchase } = await supabaseClient
      .from('content_purchases')
      .select('id')
      .eq('buyer_id', userData.user.id)
      .eq('creator_id', creator_id)
      .eq('status', 'completed')
      .maybeSingle();

    if (existingPurchase) {
      return new Response(
        JSON.stringify({ 
          error: 'Você já possui acesso ao conteúdo deste criador' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }

    // Create purchase record
    const { data: purchase, error: purchaseError } = await supabaseClient
      .from('content_purchases')
      .insert({
        buyer_id: userData.user.id,
        creator_id,
        amount_cents,
        creator_share_cents: creatorShare,
        app_share_cents: appShare,
        status: 'pending'
      })
      .select()
      .single();

    if (purchaseError) {
      throw purchaseError;
    }

    // In a real implementation, you would integrate with a PIX payment gateway here
    // For now, we'll simulate the payment process
    const pixPaymentUrl = `https://payment-gateway.example.com/pix?amount=${amount_cents}&purchase_id=${purchase.id}`;

    console.log(`Purchase created: ${purchase.id} for user ${userData.user.id}`);

    return new Response(
      JSON.stringify({ 
        purchase_id: purchase.id,
        payment_url: pixPaymentUrl,
        amount_formatted: `R$ ${(amount_cents / 100).toFixed(2).replace('.', ',')}`
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error creating purchase:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});