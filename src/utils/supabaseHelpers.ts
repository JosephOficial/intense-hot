
import { supabase } from "@/integrations/supabase/client";

// Helper function to safely get properties from potentially missing columns
export const safeGet = <T, K extends string>(obj: any, key: K, defaultValue: T): T => {
  if (obj && typeof obj === 'object' && key in obj) {
    return obj[key] as T;
  }
  return defaultValue;
};

// Check if a column exists in a table
export const columnExists = async (table: string, column: string): Promise<boolean> => {
  try {
    // Get a single row to check its structure
    const { data, error } = await supabase
      .from(table as "profiles" | "messages" | "direct_messages" | "gallery_photos" | "posts" | "premium_subscriptions" | "profile_ratings")
      .select('*')
      .limit(1);
    
    if (error || !data || data.length === 0) {
      console.error(`Error checking if column ${column} exists in ${table}:`, error);
      return false;
    }
    
    return column in data[0];
  } catch (error) {
    console.error(`Error checking if column ${column} exists in ${table}:`, error);
    return false;
  }
};

// Create a safe profile object that handles missing columns
export const createSafeProfileObject = (profile: any) => {
  if (!profile) return null;
  
  return {
    id: safeGet(profile, 'id', ''),
    user_id: safeGet(profile, 'user_id', ''),
    full_name: safeGet(profile, 'full_name', ''),
    avatar_url: safeGet(profile, 'avatar_url', null),
    referral_code: safeGet(profile, 'referral_code', ''),
    referrals: safeGet(profile, 'referrals', 0),
    referred_by: safeGet(profile, 'referred_by', null),
    // Add other profile fields as needed
  };
};

// Helper function to safely update a profile by including only existing columns
export const safeUpdateProfile = async (userId: string, data: Record<string, any>) => {
  try {
    // Check if columns exist first
    const { data: columnsData, error: columnsError } = await supabase
      .from('profiles' as const)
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
    if (Object.keys(validData).length > 0) {
      const { data: updatedData, error } = await supabase
        .from('profiles' as const)
        .update(validData)
        .eq('user_id', userId);
        
      return { data: updatedData, error };
    } else {
      console.warn('No valid data to update');
      return { data: null, error: null };
    }
  } catch (error) {
    console.error('Error in safeUpdateProfile:', error);
    return { data: null, error };
  }
};

// Safely extract properties from a query result
export const extractDataFromResult = (result: any, defaultValue: any = {}) => {
  if (result && !result.error && result.data) {
    return result.data;
  }
  return defaultValue;
};
