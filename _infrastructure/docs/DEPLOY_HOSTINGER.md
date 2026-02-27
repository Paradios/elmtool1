# Hostinger Deploy (Static, Beginner-Friendly)

## 1) Build a clean upload folder
From project root:

```bash
./_infrastructure/scripts/prepare_hostinger_drop.sh
```

This creates:

`hostinger-drop/`

Only runtime files are included (no `.md`, no `supabase/`, no scripts, no env files).

Optional (creates upload zip):

```bash
./prepare_hostinger_zip.sh
```

This creates `hostinger-drop.zip`.

## 2) What to upload
Upload only the **contents** of `hostinger-drop/` into Hostinger `public_html`.

Expected files after upload:
- `index.html`
- `app.js`
- `styles.css`
- `config.js`
- `minister/` (with `index.html`, `config.js`, `minister.css`, `minister.js`)
- `.htaccess`

## 3) Hostinger hPanel notes
- If using Git deploy, set Install Path empty (deploys to `public_html`) and ensure target is empty first.
- If using File Manager, upload/extract directly into `public_html`.
- If using FTP/SFTP, upload to `public_html`.

## 4) Supabase Auth redirect URLs (required for magic link)
In Supabase Auth settings:

- Site URL: `https://elm.sy-sy.com/`
- Additional Redirect URLs:
  - `https://elm.sy-sy.com/`
  - `https://elm.sy-sy.com/minister/`

## 5) Quick test after deploy
1. Open `https://elm.sy-sy.com/` and test login.
2. Open `https://elm.sy-sy.com/minister/` and test minister login.
3. Confirm owner/admin can publish; minister cannot access internal desk data.
