# Quick Zaika

Quick Zaika – Order your favorite food from local restaurants and get it delivered right to your doorstep. Discover, order, track, and enjoy!

Final Year Project, built to the SRS, SDD and Master Guide. This repository is the **web app**: customer storefront, restaurant partner panel and admin panel.

**Stack:** React 19, Vite, TypeScript, Tailwind CSS 4, React Router, TanStack Query, i18next (English / اردو with RTL), light and dark themes.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
```

## Build for hosting

```bash
npm run build     # outputs dist/
```

`dist/` is a static site. `public/.htaccess` (copied into `dist/`) rewrites every route to `index.html`, so deep links like `/restaurant/orders` work on Apache / Hostinger.

### Hostinger

- **Node.js Web App (Git deploy):** connect this repo, framework **Vite**, build command `npm run build`, output directory `dist`.
- **Plain shared hosting:** run `npm run build` and upload the contents of `dist/` to `public_html/`.

## Environment

Copy `.env.example` to `.env`. `VITE_API_URL` is the API base (for example `https://api.quickzaika.pk/api/v1`). Leave it empty in development.

## Folders

| Path | What it is |
|---|---|
| `src/components` | Design-system UI and layouts |
| `src/features` | Screens, grouped by area (storefront, restaurant, admin, auth) |
| `src/i18n` | English and Urdu strings |
| `src/styles` | Design tokens (Tailwind theme) |
| `public/brand` | Logos |
| `docs/` | Brand guide and design tokens |
