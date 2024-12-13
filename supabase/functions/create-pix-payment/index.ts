import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { GN_CLIENT_ID, GN_CLIENT_SECRET, GN_CERT, GN_PIX_KEY } from '../_shared/constants.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const supabaseUrl = Deno.env.get('SUPABASE_URL')
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const supabase = createClient(supabaseUrl!, supabaseServiceKey!)

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { user_id } = await req.json()
    console.log('Creating PIX payment for user:', user_id)

    // Convert base64 cert to Uint8Array for fetch
    const certBuffer = Uint8Array.from(atob(GN_CERT), c => c.charCodeAt(0))
    
    // Get Gerencianet access token
    const authResponse = await fetch('https://api-pix-h.gerencianet.com.br/oauth/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${GN_CLIENT_ID}:${GN_CLIENT_SECRET}`)}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        grant_type: 'client_credentials'
      }),
      // Add certificate to request
      cert: certBuffer
    })
    
    if (!authResponse.ok) {
      console.error('Auth Error:', await authResponse.text())
      throw new Error('Failed to authenticate with Gerencianet')
    }

    const { access_token } = await authResponse.json()
    console.log('Got access token from Gerencianet')

    // Create PIX charge
    const chargeResponse = await fetch('https://api-pix-h.gerencianet.com.br/v2/cob', {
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
        chave: GN_PIX_KEY,
        solicitacaoPagador: 'Assinatura Premium Lovable'
      }),
      // Add certificate to request
      cert: certBuffer
    })

    if (!chargeResponse.ok) {
      console.error('Charge Error:', await chargeResponse.text())
      throw new Error('Failed to create PIX charge')
    }

    const charge = await chargeResponse.json()
    console.log('Created PIX charge:', charge.txid)

    // Create subscription record
    const { data: subscription, error: dbError } = await supabase
      .from('premium_subscriptions')
      .insert({
        user_id,
        status: 'pending',
        payment_id: charge.txid
      })
      .select()
      .single()

    if (dbError) {
      console.error('Database Error:', dbError)
      throw dbError
    }

    console.log('Created subscription record:', subscription.id)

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
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})