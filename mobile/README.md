# Lendwatch Mobile

React Native mobile app for Lendwatch, built with Expo SDK 54 and NativeWind.

## Tech Stack

| Technology | Version |
|---|---|
| Expo | SDK 54 |
| React Native | 0.81.5 |
| NativeWind | 4.x (Tailwind for RN) |
| React Native Reanimated | 3.x |
| TypeScript | 5.x |

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Expo Go](https://expo.dev/go) app installed on your phone (iOS or Android)

## Getting Started

### Install dependencies

```bash
npm install --legacy-peer-deps
```

### Run the app

**With tunnel (recommended — works on any network):**

```bash
npx expo start --go --tunnel
```

**On local network (phone and PC must be on same WiFi):**

```bash
npx expo start --go
```

Then scan the QR code with:
- **iPhone** — Camera app
- **Android** — Expo Go app

> If you see a Babel/cache error, add `--clear` to force a fresh build:
> ```bash
> npx expo start --go --tunnel --clear
> ```

### Run on specific platform

```bash
npm run android   # Opens Android emulator
npm run ios       # Opens iOS simulator (macOS only)
npm run web       # Opens in browser
```

## Project Structure

```
mobile/
├── src/
│   ├── components/   # Shared UI components
│   ├── features/     # Feature modules (borrowers, loans, users)
│   ├── pages/        # Screen-level components (dashboard, ...)
│   ├── hooks/        # Custom React hooks
│   ├── store/        # State management
│   ├── context/      # React context providers
│   ├── lib/          # API clients and external integrations
│   ├── utils/        # Helper functions
│   ├── config/       # App configuration
│   └── types/        # TypeScript type definitions
├── assets/           # Images, icons, splash screen
├── App.tsx           # Root component
├── babel.config.js   # Babel config (expo + reanimated)
├── metro.config.js   # Metro bundler config (NativeWind)
├── tailwind.config.js
└── app.json          # Expo app config
```

## Troubleshooting

| Error | Fix |
|---|---|
| "Project incompatible with Expo Go" | Update Expo Go on your phone via the App Store / Play Store |
| App stuck on "Opening project…" | Use `--tunnel` flag or make sure phone and PC are on the same WiFi |
| Babel plugin error | Run with `--clear` to purge Metro cache |
| Module not found | Run `npm install --legacy-peer-deps` then restart |
