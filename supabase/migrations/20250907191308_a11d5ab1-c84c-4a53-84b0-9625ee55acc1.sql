-- Create storage bucket for creator content
INSERT INTO storage.buckets (id, name, public, allowed_mime_types, file_size_limit)
VALUES (
  'creator-content', 
  'creator-content', 
  true,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime'],
  100 * 1024 * 1024  -- 100MB limit
);

-- Create RLS policies for creator content bucket
CREATE POLICY "Authenticated users can view creator content" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'creator-content' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can upload their own creator content" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'creator-content' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can update their own creator content" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'creator-content' 
  AND auth.uid() = owner
)
WITH CHECK (
  bucket_id = 'creator-content' 
  AND auth.uid() = owner
);

CREATE POLICY "Users can delete their own creator content" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'creator-content' 
  AND auth.uid() = owner
);