-- Ensure public storage bucket for user avatars and content
-- Create or update bucket 'user-content' as public
insert into storage.buckets (id, name, public)
values ('user-content', 'user-content', true)
on conflict (id) do update set public = excluded.public, name = excluded.name;

-- Create policies if they don't exist
-- Public read access for user-content bucket
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read user-content'
  ) THEN
    CREATE POLICY "Public read user-content"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'user-content');
  END IF;
END
$$;

-- Users can insert into their own folder (first path segment = auth.uid())
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Users can insert their own objects in user-content'
  ) THEN
    CREATE POLICY "Users can insert their own objects in user-content"
    ON storage.objects
    FOR INSERT
    WITH CHECK (
      bucket_id = 'user-content'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
  END IF;
END
$$;

-- Users can update their own objects
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Users can update their own objects in user-content'
  ) THEN
    CREATE POLICY "Users can update their own objects in user-content"
    ON storage.objects
    FOR UPDATE
    USING (
      bucket_id = 'user-content'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
  END IF;
END
$$;

-- Users can delete their own objects
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Users can delete their own objects in user-content'
  ) THEN
    CREATE POLICY "Users can delete their own objects in user-content"
    ON storage.objects
    FOR DELETE
    USING (
      bucket_id = 'user-content'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
  END IF;
END
$$;