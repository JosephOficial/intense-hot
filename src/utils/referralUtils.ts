
import { supabase } from "@/integrations/supabase/client";

/**
 * Checks if a specific column exists in the profiles table
 */
export const checkColumnExists = async (columnName: string): Promise<boolean> => {
  try {
    // Direct SQL query since RPC function might not exist yet
    const { data, error } = await supabase
      .from('profiles')
      .select(columnName)
      .limit(1)
      .maybeSingle();
    
    // If we can query the column without an error, it exists
    if (!error) {
      return true;
    }
    
    // If there's an error containing "column" and "does not exist", the column doesn't exist
    if (error && error.message && error.message.includes('column') && error.message.includes('does not exist')) {
      return false;
    }
    
    // For any other errors, log and return false
    console.warn(`Error checking if ${columnName} column exists:`, error);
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
    // Generate a random code as a fallback
    const randomCode = generateRandomCode();
    
    // Check if we can try using the DB function
    const hasSequence = await checkColumnExists('referral_code');
    if (!hasSequence) {
      return randomCode;
    }
    
    // Try a direct query to get the next value in the sequence
    try {
      // Use a direct query with the raw SQL function instead of rpc
      const { data, error } = await supabase.from('profiles')
        .select('*')
        .limit(1)
        .single();
      
      if (error) {
        return randomCode;
      }
      
      // Try to call the function directly
      try {
        // Call the RPC function with correct typing
        const { data: seqData, error: seqError } = await supabase.rpc(
          'get_next_referral_code',
          {},
          { count: 'exact' }
        ) as unknown as { data: string; error: any };
        
        if (!seqError && seqData) {
          return seqData;
        } else {
          console.warn("Could not get sequential code:", seqError);
          return randomCode;
        }
      } catch (error) {
        console.warn("Error calling get_next_referral_code:", error);
        return randomCode;
      }
    } catch (error) {
      console.warn("Could not get sequential code, using random:", error);
      return randomCode;
    }
  } catch (error) {
    console.warn("Error generating code, using random:", error);
    return generateRandomCode();
  }
};

/**
 * Fallback: Generate a random referral code
 */
export const generateRandomCode = (): string => {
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
    // First check if the column exists
    const columnExists = await checkColumnExists('referral_code');
    if (!columnExists) {
      console.warn('Referral code column does not exist yet');
      return;
    }
    
    // Create update object with explicit typing
    const updateData: Record<string, any> = { referral_code: referralCode };
    
    // Update the referral code
    const { error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', userId);
      
    if (error) {
      console.warn('Error updating referral code:', error);
    }
  } catch (error) {
    console.error('Error in updateUserReferralCode:', error);
    // Don't throw, as the column might not exist yet
  }
};
