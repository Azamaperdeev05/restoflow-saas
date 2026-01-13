import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { image } = await req.json()
    
    if (!image) {
      throw new Error('Image data is required')
    }

    // Get API Key from env or use default (provided in task)
    const apiKey = Deno.env.get('IMGBB_API_KEY') ?? '96b2662f0e095a8ba8bddbe5f82c1e9a';

    // Create form data for ImgBB
    const formData = new FormData();
    formData.append('key', apiKey);
    formData.append('image', image); // ImgBB supports base64 string here

    const response = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (!result.success) {
      console.error('ImgBB Error:', result);
      throw new Error(result.error?.message || 'Failed to upload to ImgBB');
    }

    return new Response(
      JSON.stringify({ 
        url: result.data.url,
        delete_url: result.data.delete_url 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
