import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0"
import { GN_CLIENT_ID, GN_CLIENT_SECRET, GN_CERT } from '../_shared/constants.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const supabaseUrl = Deno.env.get('SUPABASE_URL')
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const supabase = createClient(supabaseUrl!, supabaseServiceKey!)

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Deriva o usuário do token, nunca do corpo da requisição
    const authHeader = req.headers.get('Authorization') ?? ''
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      )
    }
    const { data: userData, error: userError } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
    if (userError || !userData?.user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      )
    }
    const user_id = userData.user.id
    
    // Get Gerencianet access token
    const authResponse = await fetch('https://api-pix.gerencianet.com.br/oauth/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${GN_CLIENT_ID}:${GN_CLIENT_SECRET}`)}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        grant_type: 'client_credentials'
      })
    })
    
    const { access_token } = await authResponse.json()

    // Create PIX charge
    const chargeResponse = await fetch('https://api-pix.gerencianet.com.br/v2/cob', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        calendario: {
          expiracao: 3600
        },
        valor: {
          original: '9.00'
        },
        chave: 'sua_chave_pix', // Replace with your PIX key
        solicitacaoPagador: 'Assinatura Premium Lovable'
      })
    })

    const charge = await chargeResponse.json()

    // Create subscription record
    const { data: subscription, error } = await supabase
      .from('premium_subscriptions')
      .insert({
        user_id,
        status: 'pending',
        payment_id: charge.txid
      })
      .select()
      .single()

    if (error) throw error

    // Process referral commission asynchronously (don't block payment)
    try {
      console.log('🎯 Triggering referral commission processing...');
      supabase.functions.invoke('process-referral-commission', {
        body: {
          payment_id: subscription.id,
          user_id: user_id,
          amount_cents: 900 // R$ 9,00 in cents
        }
      }).then(response => {
        if (response.error) {
          console.error('❌ Commission processing failed:', response.error);
        } else {
          console.log('✅ Commission processed:', response.data);
        }
      });
    } catch (commissionError) {
      console.error('❌ Failed to invoke commission function:', commissionError);
    }

    return new Response(
      JSON.stringify({ 
        pixCopiaECola: charge.qrcode,
        subscriptionId: subscription.id 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro interno do servidor' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})