@echo off
echo =======================================================
echo Building Offline React Native APK (Debug ^& Release)
echo =======================================================

echo.
echo [1/3] Creating assets directory if it doesn't exist...
if not exist "android\app\src\main\assets" mkdir "android\app\src\main\assets"

echo.
echo [2/3] Bundling JavaScript into offline assets...
call npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res

echo.
echo [3/3] Running Gradle to assemble the APKs...
cd android
call .\gradlew assembleDebug assembleRelease

echo.
echo =======================================================
echo SUCCESS! Your offline APKs have been generated.
echo =======================================================
echo Debug APK: android\app\build\outputs\apk\debug\app-debug.apk
echo Release APK: android\app\build\outputs\apk\release\app-release.apk
pause
