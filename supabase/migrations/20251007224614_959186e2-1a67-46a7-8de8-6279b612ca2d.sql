-- Drop the problematic policy that checks privacy_settings
DROP POLICY IF EXISTS "Users can view gallery photos based on profile privacy" ON gallery_photos;

-- Create new simplified policy: authenticated users can view all galleries
CREATE POLICY "Authenticated users can view all galleries"
ON gallery_photos
FOR SELECT
USING (auth.uid() IS NOT NULL);