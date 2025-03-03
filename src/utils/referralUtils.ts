
import { supabase } from "@/integrations/supabase/client";

/**
 * Checks if a specific column exists in the profiles table
 */
export const checkColumnExists = async (columnName: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase.rpc('check_column_exists', { 
      table_name: 'profiles', 
      column_name: columnName 
    });
    
    if (!error && data) {
      return true;
    }
    return false;
  } catch (error) {
    console.warn(`Could not check if ${columnName} column exists:`, error);
    return false;
  }
};

/**
 * Generate a sequential referral code using Supabase function
 */
export const generateSequentialCode = async (): Promise<string> => {
  try {
    // Try to use the Supabase function to get next code
    const { data, error } = await supabase.rpc('get_next_referral_code');
    
    if (!error && data) {
      return data;
    } else {
      // Fallback to random code if function doesn't exist yet
      return generateRandomCode();
    }
  } catch (error) {
    console.warn("Could not get sequential code, using random:", error);
    return generateRandomCode();
  }
};

/**
 * Fallback: Generate a random referral code
 */
export const generateRandomCode = (): Promise<string> | string => {
  // Generate a number between 0 and 99
  const randomPart = Math.floor(Math.random() * 100);
  // Pad with leading zeros to ensure it's 2 digits
  return randomPart.toString().padStart(2, '0');
};

/**
 * Update a user's referral code in the database
 */
export const updateUserReferralCode = async (userId: string, referralCode: string): Promise<void> => {
  try {
    // Try to update, but handle the case where the column doesn't exist yet
    const { error } = await supabase
      .from('profiles')
      .update({ referral_code: referralCode })
      .eq('id', userId);
      
    if (error) {
      console.warn('Error updating referral code:', error);
    }
  } catch (error) {
    console.error('Error in updateUserReferralCode:', error);
    // Don't throw, as the column might not exist yet
  }
};
