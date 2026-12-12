DROP POLICY IF EXISTS "Authenticated users can upload user content" ON storage.objects;
CREATE POLICY "Authenticated users can upload user content" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'user-content' AND owner_id = (select auth.uid()::text));