# Medical Assistant — Mobile (Expo)

## Setup

```bash
npm install
```

Edit `src/services/api.js` and set `API_BASE_URL` to your backend's LAN IP
(not `localhost` — your phone can't reach your computer's localhost):

```js
export const API_BASE_URL = 'http://192.168.1.23:4000';
```

Find your LAN IP with `ipconfig` (Windows) or `ifconfig` / `ip addr` (Mac/Linux).

## Run

```bash
npx expo start
```

Scan the QR code with the **Expo Go** app on your phone. Make sure your
phone and computer are on the same Wi-Fi network.

## Screens

- **HomeScreen** — take a photo or pick one from your library, add more
  than one for multi-page documents, then tap "Analyze Document"
- **ReportScreen** — calls the backend, renders the structured report
  (medications, lab tests, results, imaging/pathology findings, summary),
  and lets you export/share the PDF version

## Building a real installable app later

When you're ready to go beyond Expo Go:

```bash
npm install -g eas-cli
eas build --platform android   # or ios
```

This needs a free Expo account and produces a real `.apk`/`.ipa` you can
install without Expo Go.
