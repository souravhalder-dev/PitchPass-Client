# PitchPass Client (Next.js 15 + TypeScript + Tailwind CSS v4)

Frontend web application for the PitchPass Turf & Court Booking platform.

## Architecture Note
All browser requests hit same-origin `/api/*`, which `next.config.ts` rewrites to `BACKEND_INTERNAL_URL/api/*`. This keeps the `httpOnly` JWT session cookie first-party across localhost and cloud deployments (Vercel + Render/Railway) and prevents hard-reload failures on private routes.

## Scripts
- `npm run dev` — Start Next.js development server on `http://localhost:3000`
- `npm run build` — Build production bundle
- `npm start` — Serve production build
- `npm run lint` — Run ESLint

## Environment Variables
See `.env.example`:
- `BACKEND_INTERNAL_URL` — Express API origin (e.g., `http://localhost:5000`)
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Optional Google OAuth Web Client ID
