# Zo Imaginator

The Zo World creative studio — image, video, 3D, and storytelling on one canvas.

Bring-your-own-key. 200+ cloud models via the Muapi.ai gateway, plus direct Tripo for text-to-3D. Built for the Zo team and Zo World citizens.

## What it does

- **Image Studio** — text-to-image and image-to-image across Flux, Nano Banana, Seedream, Midjourney, Ideogram, and more
- **Video Studio** — text-to-video and image-to-video across Sora 2, Veo 3, Kling v3, Seedance 2.0, Wan, LTX
- **Cinema Studio** — multi-shot cinematic flows
- **Lipsync Studio** — drive a portrait from any audio
- **Workflow Studio** — drag-and-drop node canvas to chain models into pipelines
- **Agent Studio** — autonomous creative agents
- **Text-to-3D** *(Zo addition)* — direct Tripo image-to-model and text-to-model with GLB output
- **Zo Templates** *(coming)* — pre-baked node graphs for badge, bag, and anime workflows

## Architecture

```
Zo Imaginator (Next.js, hosted on Vercel)
       │
       ├── Cloud models (200+) ──► Muapi.ai gateway (BYO Muapi key)
       │
       └── Direct adapters ──► Tripo, fal.ai, OpenAI (BYO direct keys)
```

Vendor-agnostic node router so we can keep adding direct adapters when bypassing Muapi makes sense (cost, models Muapi does not carry, GLB output, etc.).

## Run locally

```bash
git clone https://github.com/ZoHouse/zo-imaginator.git
cd zo-imaginator
npm run setup     # installs deps + builds workspace packages
npm run dev       # http://localhost:3000
```

On first launch, click **Settings** and enter your Muapi.ai API key (free tier from https://muapi.ai). Direct vendor keys (Tripo, fal.ai, OpenAI) are optional, only needed for the corresponding nodes.

## Deploy

Hosted on Vercel at **imaginator.zo.xyz**. The repo auto-deploys on push to `main`.

For your own deploy:
```bash
vercel deploy --prod
```

## Credits

Forked from [Open-Generative-AI](https://github.com/Anil-matcha/Open-Generative-AI) (MIT) by Anil Matcha — the underlying multi-model UI is theirs. Zo Imaginator adds Zo branding, direct vendor adapters (Tripo and beyond), Zo workflow templates, and Vercel-hosted deployment for the Zo team.

Powered by [Muapi.ai](https://muapi.ai) for cloud model orchestration.

## License

MIT (inherits from upstream).
