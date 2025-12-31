-- Storage Policies for factsheet-images bucket
-- Run this in Supabase SQL Editor to allow public uploads

-- Allow public to insert (upload) files
CREATE POLICY "Allow public uploads"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (bucket_id = 'factsheet-images');

-- Allow public to read files
CREATE POLICY "Allow public reads"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'factsheet-images');

-- Allow public to update files (optional, for upserts)
CREATE POLICY "Allow public updates"
ON storage.objects
FOR UPDATE
TO public
USING (bucket_id = 'factsheet-images')
WITH CHECK (bucket_id = 'factsheet-images');

-- Allow public to delete files (optional)
CREATE POLICY "Allow public deletes"
ON storage.objects
FOR DELETE
TO public
USING (bucket_id = 'factsheet-images');

