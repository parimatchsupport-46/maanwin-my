# maanwin Admin Panel

This directory is a standalone Vite + React app. Admin-specific React code,
styles, Firebase client config, runtime modules, PWA assets, and Vercel
configuration are kept here.

## Local development

From this directory:

```bash
npm ci
npm run dev
npm run build
```

The production output is `dist/` relative to this directory.

## Vercel

Set the Vercel project's **Root Directory** to `admin`. The build command,
install command, framework preset, and output directory are specified in
`vercel.json` in this directory.
