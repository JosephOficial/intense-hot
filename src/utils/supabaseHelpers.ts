
import { supabase } from "@/integrations/supabase/client";

// Helper function to safely get properties from potentially missing columns
export const safeGet = <T, K extends string>(obj: any, key: K, defaultValue: T): T => {
  if (obj && typeof obj === 'object' && key in obj) {
    return obj[key] as T;
  }
  return defaultValue;
};

// Create a safe profile object that handles missing columns
export const createSafeProfileObject = (profile: any) => {
  if (!profile) return null;
  
  return {
    id: safeGet(profile, 'id', ''),
    user_id: safeGet(profile, 'user_id', ''),
    full_name: safeGet(profile, 'full_name', ''),
    avatar_url: safeGet(profile, 'avatar_url', ''),
    referral_code: safeGet(profile, 'referral_code', ''),
    referrals: safeGet(profile, 'referrals', 0),
    // Add other profile fields as needed
  };
};

// Helper function to safely update a profile
export const safeUpdateProfile = async (userId: string, data: Record<string, any>) => {
  // Check if columns exist first
  const { data: columnsData, error: columnsError } = await supabase
    .from('profiles')
    .select('*')
    .limit(1);
  
  if (columnsError || !columnsData || columnsData.length === 0) {
    console.error('Error checking columns:', columnsError);
    return { error: columnsError || new Error('No profile data found') };
  }
  
  // Filter out properties that don't exist in the profiles table
  const validData: Record<string, any> = {};
  for (const key in data) {
    if (key in columnsData[0]) {
      validData[key] = data[key];
    } else {
      console.warn(`Column '${key}' does not exist in profiles table, skipping`);
    }
  }
  
  // Update profile with valid data
  const { data: updatedData, error } = await supabase
    .from('profiles')
    .update(validData)
    .eq('user_id', userId);
    
  return { data: updatedData, error };
};
