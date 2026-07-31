'use server';

import { createServerClient } from '@supabase/ssr';

const getAdminClient = () => {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() { return []; },
        setAll() {}
      }
    }
  );
};

export async function uploadCatalogImage(formData: FormData) {
  try {
    const file = formData.get('file') as File;
    if (!file) throw new Error('No file provided');

    const supabase = getAdminClient();
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `catalog/${timestamp}-${random}.${ext}`;

    // Upload to site-media bucket
    const { data, error } = await supabase.storage
      .from('site-media')
      .upload(fileName, buffer, {
        contentType: file.type || 'image/jpeg',
        upsert: true,
      });

    if (error) throw error;

    const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/site-media/${fileName}`;
    return { success: true, url: publicUrl };
  } catch (error: any) {
    console.error('Error uploading image:', error);
    return { success: false, error: error.message };
  }
}
