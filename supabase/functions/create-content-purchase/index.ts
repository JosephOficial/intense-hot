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

    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Invalid authentication');
    }

    const { creator_id, content_id, amount_cents } = await req.json();

    console.log('Creating content purchase:', { creator_id, content_id, amount_cents, buyer_id: user.id });

    // Calculate shares (60% for creator, 40% for app)
    const creatorShare = Math.floor(amount_cents * 0.6);
    const appShare = amount_cents - creatorShare;

    // Check if user already purchased this content
    const { data: existingPurchase } = await supabase
      .from('content_purchases')
      .select('id')
      .eq('buyer_id', user.id)
      .eq('creator_id', creator_id)
      .eq('content_id', content_id)
      .eq('status', 'completed')
      .single();

    if (existingPurchase) {
      return new Response(JSON.stringify({ 
        error: 'Você já possui acesso a este conteúdo' 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    // Create purchase record
    const { data: purchase, error: purchaseError } = await supabase
      .from('content_purchases')
      .insert({
        buyer_id: user.id,
        creator_id,
        content_id,
        amount_cents,
        creator_share_cents: creatorShare,
        app_share_cents: appShare,
        status: 'pending'
      })
      .select()
      .single();

    if (purchaseError) {
      console.error('Purchase creation error:', purchaseError);
      throw purchaseError;
    }

    // Simulate PIX payment (in real implementation, integrate with payment gateway)
    const paymentUrl = `https://app.picpay.com/pix/qr-code?amount=${(amount_cents / 100).toFixed(2)}&description=Compra%20de%20conte%C3%BAdo`;
    
    // In a real implementation, you would:
    // 1. Create actual PIX payment with your payment provider
    // 2. Store payment ID
    // 3. Set up webhook to update purchase status when payment is confirmed
    
    // For simulation, we'll mark as completed after 30 seconds
    setTimeout(async () => {
      try {
        await supabase
          .from('content_purchases')
          .update({ 
            status: 'completed',
            completed_at: new Date().toISOString()
          })
          .eq('id', purchase.id);
        
        console.log('Purchase completed:', purchase.id);
      } catch (error) {
        console.error('Error completing purchase:', error);
      }
    }, 30000);

    return new Response(JSON.stringify({
      purchase_id: purchase.id,
      payment_url: paymentUrl,
      amount_formatted: `R$ ${(amount_cents / 100).toFixed(2).replace('.', ',')}`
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