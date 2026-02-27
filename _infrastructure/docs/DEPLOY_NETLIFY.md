# Netlify Drop (Safe Workflow)

## Goal
Deploy only runtime files, without any `.env` file or Supabase migration files.

## 1) Prepare the Drop folder
Optional (recommended): add real values to `.env.local`:

```bash
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Then run:

```bash
./scripts/prepare_netlify_drop.sh
```

This creates `netlify-drop/` containing only:
- `index.html`
- `app.js`
- `styles.css`
- `config.js`
- `_redirects`

If minister dashboard files exist, it also includes:
- `minister.html`
- `minister.css`
- `minister.js`

The script uses `SUPABASE_URL` + `SUPABASE_ANON_KEY` from `.env.local` (or current shell) to generate `config.js`.  
If they are missing, it falls back to existing root `config.js`.

## 2) Deploy
- Open Netlify Drop.
- Drag the generated `netlify-drop/` folder (not the whole repo).
- Netlify gives you a URL, like `https://your-app.netlify.app`.

## 3) Update Supabase Auth URLs
In Supabase Dashboard:
- `Authentication` -> `URL Configuration`
- Set `Site URL` to your Netlify URL
- Add the same URL to `Redirect URLs`

If you use preview URLs, add those too.

## 4) Team member access
- Each teammate logs in once using magic link (from your deployed app URL).
- Owner/Admin opens the app and clicks `دعوة عضو`.
- Add teammate email + role (`member` usually enough).

## Notes
- Do **not** deploy or share `SUPABASE_SERVICE_ROLE_KEY`.
- Keep real secrets in local `.env.local` only.
- `config.js` should contain only `SUPABASE_URL` + `SUPABASE_ANON_KEY` for frontend runtime.
