import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Função interna: só pode ser chamada com a chave de serviço (outras edge functions)
    const authHeader = req.headers.get('Authorization') ?? ''
    if (authHeader.replace('Bearer ', '') !== supabaseServiceKey) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      )
    }

    const { payment_id, user_id, amount_cents } = await req.json()
    if (typeof user_id !== 'string' || typeof amount_cents !== 'number' || amount_cents <= 0 || amount_cents > 1000000) {
      return new Response(
        JSON.stringify({ error: 'Invalid payload' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }
    
    console.log('🎯 Processing commission for payment:', payment_id)
    
    // 1. Buscar perfil do pagante
    const { data: payerProfile, error: payerError } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', user_id)
      .single()
    
    if (payerError || !payerProfile) {
      console.log('❌ No profile found for user:', user_id)
      return new Response(
        JSON.stringify({ message: 'No commission - user has no profile' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      )
    }

    // Read referred_by from profiles_private (sensitive)
    const { data: privateRow } = await supabase
      .from('profiles_private')
      .select('referred_by')
      .eq('user_id', user_id)
      .maybeSingle()

    const referredBy = privateRow?.referred_by
    
    // 2. Verificar se foi indicado por alguém
    if (!referredBy) {
      console.log('ℹ️ User was not referred by anyone')
      return new Response(
        JSON.stringify({ message: 'No commission - no referrer' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      )
    }
    (payerProfile as any).referred_by = referredBy
    
    // 3. Calcular comissão (60%)
    const commissionAmount = Math.floor(amount_cents * 0.60)
    
    console.log(`💰 Calculating commission: ${amount_cents} * 0.60 = ${commissionAmount} cents`)
    
    // 4. Criar registro de comissão
    const { data: commission, error: commissionError } = await supabase
      .from('referral_commissions')
      .insert({
        referrer_id: payerProfile.referred_by,
        referred_user_id: payerProfile.id,
        payment_id: payment_id,
        amount_cents: commissionAmount,
        original_amount_cents: amount_cents,
        status: 'pending'
      })
      .select()
      .single()
    
    if (commissionError) {
      console.error('❌ Failed to create commission:', commissionError)
      throw commissionError
    }
    
    console.log('✅ Commission record created:', commission.id)
    
    // 5. Buscar user_id do indicador
    const { data: referrerProfile, error: referrerError } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('id', payerProfile.referred_by)
      .single()
    
    if (referrerError || !referrerProfile) {
      console.error('❌ Referrer profile not found')
      throw new Error('Referrer not found')
    }
    
    // 6. Creditar saldo usando função increment_balance
    const { data: newBalance, error: balanceError } = await supabase
      .rpc('increment_balance', {
        p_user_id: referrerProfile.user_id,
        p_amount: commissionAmount
      })
    
    if (balanceError) {
      console.error('❌ Failed to update balance:', balanceError)
      throw balanceError
    }
    
    console.log('💳 Balance updated. New balance:', newBalance, 'cents')
    
    // 7. Atualizar status da comissão
    await supabase
      .from('referral_commissions')
      .update({
        status: 'credited',
        credited_at: new Date().toISOString()
      })
      .eq('id', commission.id)
    
    console.log('✅ Commission processed successfully')
    
    return new Response(
      JSON.stringify({
        success: true,
        commission_id: commission.id,
        amount_cents: commissionAmount,
        new_balance_cents: newBalance
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
    
  } catch (error) {
    console.error('❌ Error processing commission:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
