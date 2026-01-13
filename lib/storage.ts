import { supabase } from './supabase';

const BUCKET_NAME = 'product-images';

/**
 * Uploads an image file to Supabase Storage.
 * @param file - The File object to upload.
 * @param restaurantId - The restaurant ID used for folder partitioning.
 * @returns The public URL of the uploaded image.
 */
export async function uploadProductImage(file: File, restaurantId: string): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${restaurantId}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Upload error:', uploadError);
    throw uploadError;
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);

  return data.publicUrl;
}

/**
 * Deletes an image from Supabase Storage by its public URL.
 * @param imageUrl - The full public URL of the image.
 */
export async function deleteProductImage(imageUrl: string): Promise<void> {
  // Extract the path from the URL
  const urlParts = imageUrl.split(`${BUCKET_NAME}/`);
  if (urlParts.length < 2) return;

  const filePath = urlParts[1];

  const { error } = await supabase.storage.from(BUCKET_NAME).remove([filePath]);

  if (error) {
    console.error('Delete error:', error);
    // Don't throw, as deleting old images is not critical
  }
}
