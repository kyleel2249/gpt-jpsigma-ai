# JP Jopearl AI — multi-agent / multi-model application

React + TypeScript web app, installable PWA, Capacitor 7 Android app and Cloudflare Worker AI gateway for Claude, Grok, ChatGPT, Gemini and Perplexity.

## Implemented
- Multi-provider dashboard and specialist agent roster.
- Single-model and parallel multi-agent workflows with synthesis.
- Native Android Firebase Authentication through Capacitor Firebase Authentication.
- Native Android Cloud Firestore through Capacitor Firebase Firestore.
- Web Firebase Authentication and Firestore through the Firebase JavaScript SDK.
- Anonymous and email/password sign-in, persistent session restoration, user-owned conversation history.
- Firestore rules that restrict each user to their own `users/{uid}/conversations/{id}` records.
- Android Gradle Google Services plugin 4.6.0, Firebase BoM 35.2.0, Firebase Auth and Firestore SDK dependencies.
- GitHub Actions workflow generates the complete Capacitor Android Gradle project, builds a debug APK, and uploads it as an artifact.
- Cloudflare Worker gateway verifies Firebase ID tokens; provider API keys remain server-side.

## Firebase Console setup — required before production
1. Open Firebase project `jp-sigma-ai`.
2. In **Authentication → Sign-in method**, enable **Anonymous** and **Email/Password**.
3. In **Firestore Database**, create the database in the intended region.
4. In **Firestore → Rules**, deploy the repository's `firestore.rules` (the workflow deploys rules and indexes when Firebase deployment secrets are present).
5. In **Project settings → Your apps**, confirm the Android app package is exactly `com.jpsigma.ai`. The repository's `google-services.json` must belong to that Android app.
6. Register a separate **Web app** in the same Firebase project. Configure the GitHub Actions secrets `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, and `VITE_FIREBASE_APP_ID` with that Web app's config values. The Android app ID in `google-services.json` is not the Web app ID.
7. Set GitHub Actions secrets `FIREBASE_PROJECT_ID=jp-sigma-ai` and `FIREBASE_SERVICE_ACCOUNT_JSON` to a service account JSON with Firebase Hosting and Firestore rules deployment permissions.
8. Set `VITE_API_BASE_URL` to the deployed HTTPS Cloudflare Worker URL, and set `ALLOWED_ORIGINS` to the actual web app origins.

The `google-services.json` file contains Firebase project/app identifiers and an API key, not a service-account credential. It is safe to include as Android app configuration, but restrict the API key in Google Cloud to the intended APIs and Android package/SHA fingerprints where appropriate. Never commit service-account keys or AI provider API keys.

## Local development
Requires Node.js 22 and Java 21 for Android builds.
```bash
npm install
cp .env.example .env.local
# Set VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN,
# VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID, VITE_API_BASE_URL
npm run dev
```

## Generate and build Android locally
The native project is generated reproducibly from the Capacitor 7 template. The repository keeps an Android project marker and setup documentation; CI generates the full Gradle wrapper and native source tree on each build.
```bash
npm install
npm run build
rm -rf android
npx cap add android
python .github/scripts/configure-android-firebase.py
npx cap sync android
cd android
./gradlew assembleDebug
```
APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.

The GitHub Actions workflow builds the same debug APK and uploads it under the artifact name `jp-jopearl-ai-debug-apk`. A release APK/AAB still requires release signing credentials and a release build configuration; do not distribute the debug APK as a production release.

## Cloudflare Worker
Store provider API keys only as Worker secrets:
```bash
npx wrangler secret put OPENAI_API_KEYS
npx wrangler secret put ANTHROPIC_API_KEYS
npx wrangler secret put XAI_API_KEYS
npx wrangler secret put GOOGLE_API_KEYS
npx wrangler secret put PERPLEXITY_API_KEYS
npx wrangler deploy
```
Each key secret can be a JSON array or comma-separated list. Provider credentials must never be placed in frontend variables or the APK.

## Important deployment boundary
Code and CI are prepared, but Firebase Console settings, the Web app registration, Firestore database, GitHub deployment secrets, Cloudflare secrets and a successful CI run must be confirmed before calling the service live. Conversation history is saved after successful AI responses. This starter does not yet include full billing/quota accounting, data export/deletion UI, or production release signing.
