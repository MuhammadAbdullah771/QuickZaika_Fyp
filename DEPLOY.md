# Deploying to Hostinger (GitHub → Hostinger Git)

Hostinger shared hosting cannot run Node, so the **built site in `dist/` is committed** and
Hostinger simply copies the repo into `public_html`. The root `.htaccess` serves everything from
`dist/`, and `dist/.htaccess` (from `public/.htaccess`) sends app routes like `/shops` to `index.html`.

## One-time setup

1. Point this repo at your own private GitHub repo:
   ```bash
   git remote set-url origin https://github.com/<you>/<your-private-repo>.git
   git remote remove composer
   git push -u origin main
   ```
2. Hostinger hPanel → **Websites → Advanced → Git**:
   - Repository: your private repo (add Hostinger's deploy key to GitHub → Settings → Deploy keys)
   - Branch: `main`
   - Directory: leave empty (deploys into `public_html`)
   - Turn on **Auto deployment** and copy the webhook URL into GitHub → Settings → Webhooks.
3. Production settings: create `.env.production` (never committed) with the live values, e.g.
   ```
   VITE_API_URL=https://api.your-domain.com
   VITE_APP_URL=https://your-domain.com
   ```

## Every update (module by module)

```bash
npm run release          # type-check + build + stage dist/
git add -A
git commit -m "feat: <module>"
git push
```

Always run `npm run release` before pushing, otherwise the live site keeps the old build.

## Check after deploy

- `https://your-domain.com/` loads the home page.
- Refresh on a deep link such as `/shops` or `/restaurant/ads`: it must not 404.
- `https://your-domain.com/package.json` must **not** open (it is redirected into `dist/`).
