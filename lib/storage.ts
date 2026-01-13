import { supabase } from './supabase';

const IMGBB_API_KEY = '96b2662f0e095a8ba8bddbe5f82c1e9a';

/**
 * Uploads an image file to ImgBB directly from the client.
 * @param file - The File object to upload.
 * @param _restaurantId - No longer used for path but kept for signature.
 */
export async function uploadProductImage(file: File, _restaurantId: string): Promise<string> {
  // Convert file to base64 for ImgBB
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });

  // Strip prefix
  const base64Image = base64Data.split(',')[1];

  const formData = new FormData();
  formData.append('key', IMGBB_API_KEY);
  formData.append('image', base64Image);

  try {
    const response = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error?.message || 'ImgBB upload failed');
    }

    return result.data.url;
  } catch (error) {
    console.error('ImgBB Upload Error:', error);
    throw error;
  }
}

/**
 * Deletes an image.
 * For ImgBB, we currently don't support deleting via API without storing delete_url.
 * This is a no-op for now.
 * @param imageUrl - The URL of the image.
 */
export async function deleteProductImage(imageUrl: string): Promise<void> {
  // ImgBB deletion requires delete_url which we aren't currently persisting.
  // Images will persist on ImgBB indefinitely (or until manual cleanup).
  console.log('Skipping deletion for ImgBB image:', imageUrl);
  return;
}

