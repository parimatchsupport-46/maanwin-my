# maanwin Help Center — React + Vite

This repository contains the user-facing help center and a separately buildable
admin panel.

## User website

Run these commands from the repository root:

- `npm ci` — install dependencies
- `npm run dev` — start the user website on port 8081
- `npm run build` — build the user website into `dist/`
- `npm run preview` — preview the production build

## Admin panel

The standalone admin app lives in `admin/`. It has its own `package.json`,
Vite config, entry, page/runtime code, styles, and PWA assets. From the `admin/`
directory:

- `npm ci`
- `npm run dev`
- `npm run build` — writes `admin/dist/`

For its own Vercel project, set **Root Directory** to `admin`. The Vercel build
configuration is in `admin/vercel.json`; it builds to `dist/` relative to that
root. The repository-root Vercel config is intentionally not used for the
standalone admin deployment.

## Firebase config

The admin app is self-contained and has its own client Firebase config at
`admin/src/firebase/firebaseConfig.js`. The user site config remains at
`src/firebase/firebaseConfig.js`; keep the two copies in sync if the Firebase
project settings change.

Firestore collection paths used by the apps include:

- `chats/{chatId}` and `chats/{chatId}/messages`
- `presence/{chatId}` and `presence/admin`
- `complaints`, `settings/app`, `updates`, `visitors`

**Security reminder:** verify that the deployed Firestore rules restrict these
collections to authorized users before exposing the admin panel.
