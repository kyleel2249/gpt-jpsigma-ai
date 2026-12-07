# GPT Jopearl AI — multi-agent / multi-model starter

Responsive React + TypeScript web application, installable PWA, Capacitor Android wrapper and Cloudflare Worker AI gateway for Claude, Grok, ChatGPT, Gemini and Perplexity.

## Included
- Multi-provider dashboard and specialist agent roster.
- Single-model and parallel multi-agent workflows with synthesis.
- Multiple API keys per provider using JSON arrays or comma-separated secrets.
- Firebase client configuration and Firebase ID-token verification in the Worker.
- PWA manifest/service worker, Firebase Hosting and Wrangler configuration.
- Android wrapper configuration through Capacitor.

## Local development
Requires Node.js 20+.
```bash
npm install
cp .env.example .env.local
# Fill VITE_FIREBASE_* and VITE_API_BASE_URL
npm run dev
```

## Cloudflare Worker
Set the Firebase project ID and allowed origins in `wrangler.toml`. Store provider keys only as Worker secrets:
```bash
npx wrangler secret put OPENAI_API_KEYS
npx wrangler secret put ANTHROPIC_API_KEYS
npx wrangler secret put XAI_API_KEYS
npx wrangler secret put GOOGLE_API_KEYS
npx wrangler secret put PERPLEXITY_API_KEYS
npx wrangler deploy
```
Each secret can be a JSON array such as `["key-one","key-two"]`. The current key picker is deterministic per request; it is not quota-aware global round-robin. Do not commit real credentials or place provider keys in frontend environment variables, Firebase config, or APK assets.

## Firebase
Create a Firebase project and web app, enable an Authentication sign-in provider, create Firestore if persistence is required, then copy the web config into `.env.local`. Set `FIREBASE_PROJECT_ID` in Worker vars. Configure Firestore rules before persisting user data. This starter UI does not yet implement persistent conversation history or full tenant authorization.

## Build web and Android
```bash
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Build an APK in Android Studio and configure release signing before distribution. The APK is a native shell around the web app and calls the deployed HTTPS Worker.

## Production checklist
Before public launch, add robust account/tenant authorization, Firestore security rules, durable conversation storage, global API key quota tracking, retries/backoff, circuit breakers, spending limits, streaming/cancellation, observability, automated tests, dependency audits and security review. Provider model IDs and availability vary by account and can change. This repository is a starter implementation, not a deployed production service or signed APK.
