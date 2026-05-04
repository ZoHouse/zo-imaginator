# Zo Imaginator — Internal Knowledge

Forked from Open-Generative-AI (MIT, Anil Matcha). Zo-specific notes here; refer to the original repo for architecture decisions inherited verbatim.

## Stack

- Next.js 15 (App Router) for the web app — canonical deployment
- Vite + Electron build still present in the repo but not the primary target
- React 19, Tailwind v3, npm workspaces
- Workspace packages:
  - `packages/studio` — main UI components (Image / Video / Lipsync / Cinema / Workflow / Agent studios)
  - `packages/Vibe-Workflow` — workflow builder library (drag-and-drop node canvas)
  - `packages/Open-Poe-AI` — agent runtime

## Vendor routing

```
UI node ──► routeForModel(model_id) ──► { vendor, endpoint, headers, polling }
                                          │
                ┌─────────────────────────┼──────────────────────┐
                ▼                         ▼                      ▼
        muapi.ai gateway           direct Tripo            direct fal.ai / openai
        (200+ cloud models)        (image-to-3D GLB)       (Zo additions)
```

The original code only knows about Muapi. Zo additions slot in alongside as new vendor cases in the routing layer (`packages/studio/src/muapi.js` + new adapter files).

## Brand surface

- App name everywhere: **Zo Imaginator**
- Tagline: *bring-your-own-key creative studio for the Zo World*
- Primary color: Zostel orange `#F26430` (was lime `#d9ff00`)
- Logos in `public/zo/` — `zo-symbol.svg`, `zo-house-logo.svg`, `zo-coin.png`, `zobu.png`, etc.
- Header: Zo symbol + "Zo Imaginator" wordmark

## Hosting

- Vercel project: `zo-imaginator` (under Samurai Dojo team, same as zozozo.work)
- Custom domain: `imaginator.zo.xyz`
- Auto-deploy from `main` branch
- Env vars required for direct vendor adapters: `TRIPO_API_KEY`, `FAL_KEY`, `OPENAI_API_KEY`
- Muapi keys stay BYOK (browser localStorage) — each teammate brings their own free Muapi account

## What we changed vs upstream

- Branding strip (every user-visible "Open Generative AI" / "Higgsfield" string replaced)
- Color palette swap (lime → Zostel orange)
- Zo logo + wordmark in Header
- Zo brand assets in `public/zo/`
- Rewritten README and this doc
- Forthcoming: Tripo direct adapter, Zo workflow templates (badge / bag / anime page)

## What we deliberately kept

- Muapi.ai routing intact — it is the cloud model gateway, not stripped
- Workspace package structure unchanged
- Higgsfield model NAMES in `models.js` left alone (those are real Muapi vendor model identifiers, not OGA branding)
