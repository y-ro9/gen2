import type { VercelRequest, VercelResponse } from '@vercel/node';

interface GenerateRequest {
  referenceImages: string[];
  prompts: string[];
  mode: 'single_character' | 'multiple_characters';
  characterNames?: string[];
}

interface GeneratedImage {
  prompt: string;
  url: string;
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function pollForResult(predictionId: string, headers: Record<string, string>): Promise<string> {
  const maxAttempts = 120; // 10 minutes max
  let attempts = 0;
  
  while (attempts < maxAttempts) {
    try {
      const response = await fetch(`https://api.replicate.com/v2/predictions/${predictionId}`, {
        method: 'GET',
        headers
      });
      
      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to get prediction: ${error}`);
      }
      
      const result = await response.json();
      
      if (result.status === 'succeeded') {
        const output = result.output;
        if (Array.isArray(output)) {
          return output[0];
        }
        return output;
      }
      
      if (result.status === 'failed') {
        throw new Error(result.error || 'Generation failed');
      }
      
      if (result.status === 'canceled') {
        throw new Error('Generation was canceled');
      }
      
      await sleep(5000);
      attempts++;
    } catch (error) {
      if (attempts > 3) throw error;
      await sleep(2000);
      attempts++;
    }
  }
  
  throw new Error('Generation timed out');
}

async function generateImage(
  referenceImage: string,
  prompt: string,
  headers: Record<string, string>
): Promise<string> {
  // Use SDXL img2img for character-consistent generation
  // The reference image guides the generation while the prompt describes the scene
  const response = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      version: "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
      input: {
        image: referenceImage,
        prompt: `${prompt}, photorealistic, high quality, detailed, 8k uhd, sharp focus`,
        negative_prompt: "cartoon, anime, low quality, blurry, distorted, ugly, bad anatomy, deformed, watermark, text, signature",
        num_inference_steps: 50,
        strength: 0.65,
        guidance_scale: 8,
        num_outputs: 1,
        scheduler: "K_EULER_ANCESTRAL"
      }
    })
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to start generation: ${error}`);
  }
  
  const result = await response.json();
  return await pollForResult(result.id, headers);
}

async function generateMultiCharacterImage(
  referenceImages: string[],
  prompt: string,
  characterNames: string[],
  headers: Record<string, string>
): Promise<string> {
  // For multiple characters, enhance the prompt with character references
  // and use the primary reference image for style guidance
  const characterList = characterNames.map((name, i) => `${name}`).join(', ');
  const enhancedPrompt = `${prompt}, featuring ${characterList}, photorealistic, high quality, detailed, cinematic lighting, 8k uhd, group photo`;
  
  // Use the first reference image as the primary style guide
  // The prompt describes the scene with all characters
  const response = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      version: "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
      input: {
        image: referenceImages[0],
        prompt: enhancedPrompt,
        negative_prompt: "cartoon, anime, low quality, blurry, distorted, ugly, bad anatomy, deformed, watermark, text, signature, missing persons",
        num_inference_steps: 50,
        strength: 0.55,
        guidance_scale: 9,
        num_outputs: 1,
        scheduler: "K_EULER_ANCESTRAL"
      }
    })
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to start generation: ${error}`);
  }
  
  const result = await response.json();
  return await pollForResult(result.id, headers);
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;
  
  if (!REPLICATE_API_TOKEN) {
    return res.status(500).json({ 
      success: false, 
      error: 'REPLICATE_API_TOKEN not configured. Please add your Replicate API key to environment variables.' 
    });
  }
  
  const headers = {
    'Authorization': `Token ${REPLICATE_API_TOKEN}`,
    'Content-Type': 'application/json'
  };
  
  try {
    const body = req.body as GenerateRequest;
    const { referenceImages, prompts, mode, characterNames } = body;
    
    if (!referenceImages || referenceImages.length === 0) {
      return res.status(400).json({ error: 'No reference images provided' });
    }
    
    if (!prompts || prompts.length === 0) {
      return res.status(400).json({ error: 'No prompts provided' });
    }
    
    const generatedImages: GeneratedImage[] = [];
    
    // Process each prompt
    for (const prompt of prompts) {
      try {
        let imageUrl: string;
        
        if (mode === 'single_character') {
          imageUrl = await generateImage(referenceImages[0], prompt, headers);
        } else {
          const names = characterNames || referenceImages.map((_, i) => `Character ${i + 1}`);
          imageUrl = await generateMultiCharacterImage(referenceImages, prompt, names, headers);
        }
        
        generatedImages.push({
          prompt,
          url: imageUrl
        });
      } catch (error) {
        console.error(`Error generating image for prompt "${prompt}":`, error);
        generatedImages.push({
          prompt,
          url: ''
        });
      }
    }
    
    return res.status(200).json({
      success: true,
      images: generatedImages
    });
    
  } catch (error) {
    console.error('Generation error:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
}
