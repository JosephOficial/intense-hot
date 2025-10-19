-- Add DELETE policy for gallery_photos
CREATE POLICY "Users can delete photos from their profile"
ON gallery_photos FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = gallery_photos.profile_id
    AND profiles.user_id = auth.uid()
  )
);