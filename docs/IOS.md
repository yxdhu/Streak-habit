# The System: iOS app

Capacitor 7 shell (WKWebView) around the same code as the web app. Bundle ID `app.yxdhu.thesystem`, iPhone only, iOS 16.4+, portrait, no permissions requested, no entitlements.

## Honest status
- The code was prepared on Linux, which has no Xcode. The IPA is built by GitHub Actions on a macOS runner (`.github/workflows/build-ios.yml`). The first run (commit 759c74a) archived and packaged successfully and its validation step found `Info.plist`, the executable and the web bundle in the IPA. **The IPA has not been opened on a device or in LiveContainer.**
- The app is a real app bundle, but the UI is HTML/CSS in a web view, not SwiftUI. Dialogs from `prompt/confirm/alert` are native iOS alerts (Capacitor). Sheets are styled as iOS bottom sheets with swipe-down dismiss.
- Tested only in headless Chrome at 393×852 with simulated safe areas (nav, monster sheet, dialogs). Not tested on a device, in LiveContainer, or in Xcode.

## Get the IPA
1. GitHub → Actions → "Build iOS IPA (unsigned)" → Run workflow.
2. Download the artifact `TheSystem-unsigned-ipa` (contains `TheSystem-unsigned.ipa`). The job fails if the IPA lacks `Info.plist`/the web bundle.

## Install
- **LiveContainer** (needs iOS 15+, installed through SideStore/AltStore): open LiveContainer, tap +, choose the IPA. Per LiveContainer's docs it re-signs apps itself. Not verified with this app.
- **SideStore / AltStore:** import the IPA; it is signed with your own Apple ID (7-day cert on a free account).
- **App Store:** needs a paid Apple Developer account, a signed archive and App Store Connect. Not set up.

## Signing
The IPA is deliberately unsigned. No certificates or passwords are in the repo. Your sideloader signs it.

## Moving existing data (important)
The iOS app has a different storage origin than the website, so data does not carry over by itself.
1. In the **web version** (after this is deployed): Settings → Backup → **Transfer everything**; save the file.
2. In the **iPhone app**: Settings → **Restore from file**, pick that file. Habits and workouts are both restored.
Inside the app, data is also mirrored to native storage (UserDefaults) so it survives web-view storage clearing. Use Settings → Save / share file for backups.

## Offline
All code, fonts and art ship inside the app, so it runs without a network. No online features are used.

## Not done / unverified
Xcode build, LiveContainer run, App Store submission, native SwiftUI rewrite, on-device performance and memory checks, VoiceOver audit.
