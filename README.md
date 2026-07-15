# Medical Assistant — Prescription & Diagnostic Interpreter

A mobile app (Expo/React Native) + backend (Node/Express) that lets a user
photograph a prescription, lab result, imaging report, or medication list,
and get back a patient-friendly explanation — powered by Claude.

This is an **educational tool**. It explains documents in plain language; it
does not diagnose, prescribe, or replace a licensed healthcare professional.
See `backend/src/prompts/systemPrompt.js` for the full behavioral contract
Claude follows (based on the "Medical Assistant v2" persona doc).

## Project structure

```
Medical-Assistant/
  backend/     Node/Express API — receives the photo, calls Claude, returns
               a structured report + optional PDF. Keeps your Anthropic API
               key server-side (never shipped to the phone).
  mobile/      Expo React Native app — camera/photo picker, sends the image
               to the backend, renders the report, exports to PDF.
```

## Why a backend at all?

Your `pipdoctor` project calls its market-data API directly from the
frontend using a `VITE_`-prefixed key, which ships the key to the browser.
That's an acceptable tradeoff for a free-tier market-data key. For this
app, the API key is your Anthropic key (cost per request) and the payload
is health information, so the key stays server-side and the phone only
ever talks to your own backend.

## Quick start

### 1. Backend

```bash
cd backend
cp .env.example .env
# paste your Anthropic API key into .env
npm install
npm run dev
```

Runs on `http://localhost:4000` by default.

### 2. Mobile app

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone. Update
`mobile/src/services/api.js` with your backend's LAN IP (not `localhost`)
so your phone can reach it — e.g. `http://192.168.1.23:4000`.

## Deployment (later)

- **Backend**: deployable free-tier on Render, Railway, or a Vercel
  serverless function — same idea as how `pipdoctor` deploys to Vercel.
- **Mobile**: `eas build` (Expo Application Services) to produce an
  installable `.apk`/`.ipa`, or keep using Expo Go during development.

## Roadmap / where to take it next

- [ ] Persist report history locally (AsyncStorage) so past scans aren't lost
- [ ] Multi-image upload for multi-page documents
- [ ] Compare lab results across visits and flag trends (Step 5 of the prompt)
- [ ] Auth, if you want reports tied to a specific patient/user
- [ ] Rate limiting / abuse protection on the backend before any public deploy

## Disclaimer

Educational tool only. Not a substitute for professional medical advice,
diagnosis, or treatment. Always consult a qualified healthcare provider.
