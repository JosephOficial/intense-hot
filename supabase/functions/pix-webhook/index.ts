import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { GN_WEBHOOK_SECRET } from '../_shared/constants.ts'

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
    // Validate webhook signature
    const signature = req.headers.get('x-signature')
    const expectedSignature = req.headers.get('x-hub-signature')
    
    if (!signature && !expectedSignature) {
      throw new Error('Missing webhook signature')
    }
    
    // Validate against webhook secret with better security
    if (signature !== GN_WEBHOOK_SECRET && expectedSignature !== GN_WEBHOOK_SECRET) {
      console.error('Invalid webhook signature received')
      throw new Error('Invalid webhook signature')
    }

    const body = await req.json()
    const { pix } = body
    
    // Validate payload structure
    if (!pix || !Array.isArray(pix) || pix.length === 0) {
      throw new Error('Invalid payload structure')
    }
    
    // Validate required fields
    const transaction = pix[0]
    if (!transaction.txid) {
      throw new Error('Missing transaction ID')
    }
    
    // Update subscription status
    const { error } = await supabase
      .from('premium_subscriptions')
      .update({ 
        status: 'active',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
      })
      .eq('payment_id', transaction.txid)

    if (error) throw error

    return new Response(
      JSON.stringify({ received: true }),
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