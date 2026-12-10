# Deploy the POC to Cloudflare (accl.librenxt.eu)

## 1. Pages project (5 min)
1. Cloudflare dashboard > **Workers & Pages** > **Create** > **Pages** > **Connect to Git**.
2. Authorize GitHub, pick `pdenessen/accl-website`, production branch **main**.
3. Framework preset **Astro**. Build command `npm run build`, output `dist`.
4. Environment variable `NODE_VERSION` = `22`. **Save and Deploy**.
5. Check `https://accl-website.pages.dev` (name may differ).

## 2. Subdomain
- Pages project > **Custom domains** > **Set up a domain** > `accl.librenxt.eu`.
- If librenxt.eu DNS is on Cloudflare: the CNAME is added for you.
- If not: at your DNS host add `CNAME accl -> accl-website.pages.dev`, then wait for the domain to turn **Active**.

## 3. CMS sign-in
Quick test (you only): open `/admin/`, choose **Sign in with token**, paste a GitHub fine-grained token
(repo `accl-website`, Contents: read and write).

For the secretary (GitHub button):
1. Deploy https://github.com/sveltia/sveltia-cms-auth (button "Deploy to Cloudflare Workers").
2. GitHub > Settings > Developer settings > **OAuth Apps** > New. Homepage `https://accl.librenxt.eu`,
   callback `https://sveltia-cms-auth.<your-account>.workers.dev/callback`.
3. Worker > Settings > Variables: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (encrypted),
   `ALLOWED_DOMAINS=accl.librenxt.eu`.
4. In `public/admin/config.yml` uncomment `base_url` and put the Worker URL. Commit.
5. The secretary needs a free GitHub account, added as collaborator (Write) on the repo.

## 4. Nightly rebuild (optional)
Pages project > Settings > Builds > **Deploy hooks** > add hook for `main`.
Copy the URL into GitHub repo > Settings > Secrets > Actions > `CF_DEPLOY_HOOK`.

## 5. Photos
GitHub > Actions > **Copy photos from old site** > Run workflow (once, before the old site goes offline).
