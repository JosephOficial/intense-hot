CREATE POLICY "streamer upload own" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'streamer-videos' AND (storage.foldername(name))[1] = auth.uid()::text AND public.can_publish_streamer(auth.uid()));
CREATE POLICY "streamer delete own" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'streamer-videos' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin(auth.uid())));
CREATE POLICY "streamer watch allowed" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'streamer-videos' AND (
  (storage.foldername(name))[1] = auth.uid()::text OR public.is_admin(auth.uid())
  OR EXISTS (SELECT 1 FROM public.streamer_videos v WHERE v.video_path = storage.objects.name AND public.streamer_can_watch(v.id))));