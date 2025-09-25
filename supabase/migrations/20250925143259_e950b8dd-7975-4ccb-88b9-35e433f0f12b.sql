-- Allow users to delete their own creator profiles
CREATE POLICY "Users can delete their own creator profile"
ON public.creator_profiles
FOR DELETE
USING (auth.uid() = user_id);