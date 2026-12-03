# maanwin Help Center — React + Vite

This workspace is the **React version only**. The old plain HTML/CSS/JS project
has been removed.

## Scripts

- `npm install` — install dependencies
- `npm run dev` — start the Vite dev server on port 8081
- `npm run build` — build the production site into `dist/`
- `npm run preview` — preview the production build

## Structure

- `index.html` + page folders (`about/`, `account/`, `admin/`, `chat/`, ...)
  are Vite HTML entry shells.
- `src/entries/` mounts each React page directly into `document.body`.
- `src/pages/` contains the React page markup.
- `src/runtime/` contains the ported page behavior.
- `src/firebase/` contains Firebase initialization and data access.
- `src/styles/` contains the page styles.
- `public/` contains static images, favicons, and the admin PWA files.

## Firebase

Configuration lives in `src/firebase/firebaseConfig.js`.
Firestore collection paths remain:

- `chats/{chatId}` and `chats/{chatId}/messages`
- `presence/{chatId}` and `presence/admin`
- `complaints`, `settings/app`, `updates`, `visitors`
