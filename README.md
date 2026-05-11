# AI Character Consistency Image Generator

A powerful AI image generation tool with character consistency features.

## Features

- **Single Character Mode**: Generate multiple images of the same character across different scenes
- **Multiple Characters Mode**: Generate images with multiple characters maintaining their identities
- **Batch Generation**: Process multiple prompts at once
- **No Limits**: No artificial restrictions on prompts or generations

## Deployment Instructions

### 1. Clone/Upload to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_REPO_URL
git push -u origin main
```

### 2. Deploy to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Add environment variable:
   - `REPLICATE_API_TOKEN`: Your Replicate API key
4. Deploy!

### 3. Get Replicate API Key
1. Go to [replicate.com](https://replicate.com)
2. Sign up/Login
3. Go to Account Settings → API Tokens
4. Create a new token and add it to Vercel environment variables

## Environment Variables

- `REPLICATE_API_TOKEN`: Your Replicate API key (required)

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Replicate API (PhotoMaker, IP-Adapter)
- Framer Motion
- Lucide Icons

## Usage

### Tab A: Single Character + Single Prompt
1. Upload one reference image of a character
2. Enter a prompt describing the scene
3. Click Generate
4. Download the result

### Tab B: Single Character + Multiple Prompts
1. Upload one reference image
2. Enter multiple prompts (one per line)
3. Click Generate All
4. Get multiple images of the same character

### Tab C: Multiple Characters + Multiple Prompts
1. Upload multiple character reference images
2. Label each character (optional)
3. Enter prompts referring to characters by name or "all characters"
4. Click Generate All
5. Each generated image contains all characters in the scene

## Notes

- For best results, use clear, front-facing reference photos
- Reference images should be well-lit and show the character clearly
- Prompts work best when they describe the scene and action clearly
