# Sara - Your Caring Friend (Setup & Execution Guide)

This application is ready to run on **Windows PC/Laptop**, in the **Web Browser**, and as an **Android Mobile Application**.

---

## 💻 1. Running on Windows PC / Laptop (1-Click Batch Files)

We have created ready-to-run `.bat` files in the root folder:

### Option A: 1-Click Launch (`run.bat` or `start_app.bat`)
1. Double-click `run.bat` or `start_app.bat`.
2. It automatically checks for Node.js, installs any missing dependencies, starts the local server, and launches your browser at `http://localhost:3000`.

### Option B: Build Production Package for PC (`build_pc.bat`)
1. Double-click `build_pc.bat`.
2. It compiles the full production application into the `dist/` directory, ready for deployment or packaging into an `.exe` with Electron/NW.js.

---

## 📱 2. Android Mobile Application & APK Builder

The complete Capacitor Android configuration and structure have been configured:
- `android/app/src/main/AndroidManifest.xml` (Includes audio, mic, and notification permissions)
- `android/app/src/main/java/com/sara/bestfriend/app/MainActivity.java`
- `android/app/build.gradle` & `android/build.gradle`
- `capacitor.config.json`

### To Build the Android APK (1-Click on Windows):
1. **Debug APK**: Double-click `build_apk.bat` in the root folder.
   - Output: `android/app/build/outputs/apk/debug/app-debug.apk`
2. **Release APK**: Double-click `build_release_apk.bat` in the root folder.
   - Output: `android/app/build/outputs/apk/release/app-release-unsigned.apk` (or `app-release.apk`)

### To Build Signed Release APK / AAB via Android Studio:
1. Double-click `build_android.bat` or run:
   ```bash
   npm run build
   npx cap sync android
   npx cap open android
   ```
2. In Android Studio, go to **Build** → **Generate Signed Bundle / APK...**
3. Select **APK** or **Android App Bundle**, pick or create your release keystore, and build the release variant.
4. Your production-ready signed `.apk` file is ready to publish or install.

---

## ✨ Features & Enhancements Included
- **Fixed Speech & Reply Queuing**: Seamless audio playback queue prevents voice cuts, hangs, or overlaps.
- **Natural Human Conversation**: Speaks warm, emotionally expressive Hindi & Hinglish, cares about your meals, hydration, and sleep.
- **Exact Date & Time Accuracy**: Tells real-time date, day, and time instantly upon asking.
- **Night-to-Morning Auto Greeting**: Automatically greets with "Good Morning dost!" when opened in the morning after nighttime use.
- **Self-Contained (Zero Third-Party External Links)**: Completely self-contained synthetic audio & SVG assets.
- **Persistent Long-Term Memory & Timers**: Remembers names, preferences, and manages reminders & countdown timers.
