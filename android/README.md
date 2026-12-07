# Android native project

The Android Gradle project is generated reproducibly in CI with Capacitor 7. The workflow creates the complete Gradle wrapper, app module, native source tree, Firebase configuration, and debug APK. This avoids committing machine-generated Gradle wrapper binaries.

Required Firebase file: `android/app/google-services.json` (copied from the root Firebase Android app configuration during CI). The package name must be `com.jpsigma.ai`.

Local generation:
```bash
rm -rf android
npm install
npm run build
npx cap add android
cp google-services.json android/app/google-services.json
python .github/scripts/configure-android-firebase.py
npx cap sync android
cd android && ./gradlew assembleDebug
```
