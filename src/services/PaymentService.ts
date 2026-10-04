import { supabase } from "@/integrations/supabase/client";

export const createSubscription = async (userId: string) => {
  try {
    const { data, error } = await supabase.functions.invoke('create-pix-payment', {
      body: { user_id: userId }
    });
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw error;
  }
};

export const checkSubscriptionStatus = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('premium_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .order('expires_at', { ascending: false, nullsFirst: true })
      .limit(1)
      .maybeSingle();
      
    if (error) throw error;
    return data; // Will return null if no subscription is found
  } catch (error) {
    console.error('Error checking subscription:', error);
    throw error;
  }
};