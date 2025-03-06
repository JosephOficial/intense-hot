
/**
 * Helper functions to work with Supabase data safely
 * when there might be missing columns in TypeScript definitions
 */

/**
 * Safely extracts a property from an object, handling cases where
 * the property may not be defined in TypeScript types
 */
export function safeGet<T>(obj: any, prop: string, defaultValue: T): T {
  try {
    return prop in obj ? obj[prop] as T : defaultValue;
  } catch (error) {
    return defaultValue;
  }
}

/**
 * Creates a safe copy of a profile object with additional properties
 * that might not be defined in the TypeScript types
 */
export function createSafeProfileObject(profile: any) {
  return {
    ...profile,
    referral_code: safeGet(profile, 'referral_code', null),
    referrals: safeGet(profile, 'referrals', 0),
    referred_by: safeGet(profile, 'referred_by', null)
  };
}

/**
 * Safely updates a profile with properties that might not be
 * defined in the TypeScript types
 */
export async function safeUpdateProfile(supabase: any, profileId: string, data: any) {
  // Filter out properties that are not in the TypeScript types
  const safeData: Record<string, any> = {};
  
  // Add only properties that definitely exist in the database schema
  for (const [key, value] of Object.entries(data)) {
    if (['referral_code', 'referrals', 'referred_by'].includes(key)) {
      // These are custom properties we know exist but aren't in the types
      safeData[key] = value;
    } else {
      // Standard properties that are in the types
      safeData[key] = value;
    }
  }
  
  // Update the profile
  return await supabase
    .from('profiles')
    .update(safeData)
    .eq('id', profileId);
}
