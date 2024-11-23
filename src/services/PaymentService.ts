import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

export const createSubscription = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('premium_subscriptions')
      .insert([
        { 
          user_id: userId,
          status: 'pending'
        }
      ])
      .select()
      .single();
      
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
      .single();
      
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  } catch (error) {
    console.error('Error checking subscription:', error);
    throw error;
  }
};