# Icon Nest

An Android app for designing a **nest of app icons** and putting it on your home screen as a widget.

* Pick **rows × columns** (1–6 each).
* Pick an **arrangement shape**: grid, circle, diamond, triangle, heart, cross, frame, checker — or remove spots by hand.
* Pick the **background shape** (circle / rounded / square / none), its colour and opacity.
* Pick the **icon shape** (circle / rounded / square / original) and the gap between icons.
* Choose any installed app for each spot. Tapping an icon in the widget launches that app.
* Make as many nests as you like; every change updates widgets that are already on your home screen.

Built with Expo (React Native) plus a small local native module (`modules/icon-nest-native`) that provides the
Android home screen widget, the installed-apps list and icon rendering.

## Install on your phone

1. Open this repo's **Releases** page on your phone and download the latest `icon-nest-vX.Y.Z.apk`.
2. Open it and allow “Install unknown apps” for your browser/file manager if Android asks.
3. Open **Icon Nest**, create a nest, then tap **Add to home screen** (or long-press the home screen → Widgets → Icon Nest).

## Branches & releases

| Branch    | Purpose                                                                 |
| --------- | ----------------------------------------------------------------------- |
| `staging` | Day-to-day work. Nothing is built or released from here.               |
| `main`    | Release branch. **Merging into `main` builds the APK and publishes it** as a GitHub Release (`.github/workflows/release-apk.yml`). |

Each release gets a higher `versionCode`, so a new APK installs over the old one and keeps your nests.
The APK is signed with the standard Expo debug key, which is fine for installing on your own phone
(not for the Play Store).

## Development

```bash
npm install
npm run typecheck
```

The widget needs native code, so it can't run in Expo Go. To build and run on a connected device
(needs the Android SDK): `npm run android`.
