import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0"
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
    const signature = req.headers.get('x-signature')
    if (!signature || signature !== GN_WEBHOOK_SECRET) {
      throw new Error('Invalid webhook signature')
    }

    const { pix } = await req.json()
    
    // Update subscription status
    const { data: updatedSub, error } = await supabase
      .from('premium_subscriptions')
      .update({ 
        status: 'active',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
      })
      .eq('payment_id', pix[0].txid)
      .select('id, user_id')
      .single()

    if (error) throw error

    // Process referral commission after payment confirmed
    if (updatedSub) {
      try {
        console.log('🎯 Processing referral commission for confirmed payment');
        await supabase.functions.invoke('process-referral-commission', {
          body: {
            payment_id: updatedSub.id,
            user_id: updatedSub.user_id,
            amount_cents: 900 // R$ 9,00 in cents
          }
        })
      } catch (commissionError) {
        console.error('❌ Commission processing error:', commissionError);
      }
    }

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
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro interno do servidor' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})