-- Ensure chat-media bucket exists and is public
insert into storage.buckets (id, name, public)
values ('chat-media', 'chat-media', true)
on conflict (id) do update set public = excluded.public;

-- Allow public read access to files in chat-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE polname = 'chat_media_public_read'
  ) THEN
    CREATE POLICY "chat_media_public_read"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'chat-media');
  END IF;
END $$;

-- Allow authenticated users to upload files to chat-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE polname = 'chat_media_authenticated_insert'
  ) THEN
    CREATE POLICY "chat_media_authenticated_insert"
    ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'chat-media');
  END IF;
END $$;

-- Allow owners to update their own files in chat-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE polname = 'chat_media_owner_update'
  ) THEN
    CREATE POLICY "chat_media_owner_update"
    ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'chat-media' AND auth.uid() = owner)
    WITH CHECK (bucket_id = 'chat-media' AND auth.uid() = owner);
  END IF;
END $$;

-- Allow owners to delete their own files in chat-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE polname = 'chat_media_owner_delete'
  ) THEN
    CREATE POLICY "chat_media_owner_delete"
    ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'chat-media' AND auth.uid() = owner);
  END IF;
END $$;