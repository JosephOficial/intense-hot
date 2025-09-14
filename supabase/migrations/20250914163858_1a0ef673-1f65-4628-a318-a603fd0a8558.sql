-- Create or update policies for chat-media bucket
-- Ensure bucket exists and is public
insert into storage.buckets (id, name, public)
values ('chat-media', 'chat-media', true)
on conflict (id) do update set public = excluded.public;

-- Public read policy for chat-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'chat_media_public_read'
  ) THEN
    CREATE POLICY "chat_media_public_read"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'chat-media');
  END IF;
END $$;

-- Authenticated users can insert into chat-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'chat_media_authenticated_insert'
  ) THEN
    CREATE POLICY "chat_media_authenticated_insert"
    ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'chat-media');
  END IF;
END $$;

-- Owners can update their files in chat-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'chat_media_owner_update'
  ) THEN
    CREATE POLICY "chat_media_owner_update"
    ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'chat-media' AND auth.uid() = owner)
    WITH CHECK (bucket_id = 'chat-media' AND auth.uid() = owner);
  END IF;
END $$;

-- Owners can delete their files in chat-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'chat_media_owner_delete'
  ) THEN
    CREATE POLICY "chat_media_owner_delete"
    ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'chat-media' AND auth.uid() = owner);
  END IF;
END $$;