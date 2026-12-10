# Deploy the POC to Cloudflare (accl.librenxt.eu)

## 1. Worker project (Workers & Pages > Create > Continue with GitHub)
Pick `pdenessen/accl-website`, then:

| Field | Value |
|---|---|
| Project name | `accl-website` (must match `name` in `wrangler.jsonc`) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | leave default |
| Enable Preview builds | on (each branch gets a preview URL) |
| Advanced settings > Production branch | `main` |
| Advanced settings > Build variable | `NODE_VERSION` = `22` |

**Deploy**. The site is then live on `https://accl-website.<your-account>.workers.dev`.
Config is in `wrangler.jsonc` (static assets only, no server code).

## 2. Subdomain
Worker > **Settings > Domains & Routes > Add > Custom domain** > `accl.librenxt.eu`.
librenxt.eu must be a zone in the same Cloudflare account (Workers can't use an external CNAME).
If it isn't, use the workers.dev URL for the POC.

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
Worker > **Settings > Builds > Deploy Hooks** > name `nightly`, branch `main` > Create.
Copy the URL into GitHub repo > Settings > Secrets > Actions > `CF_DEPLOY_HOOK`.

## 5. Photos
GitHub > Actions > **Copy photos from old site** > Run workflow (once, before the old site goes offline).

## 6. Auto-translate in the CMS
Built into Sveltia CMS, no config change needed. The API key is entered in the CMS and stored in that browser only.

1. Get a key, pick one:
   - **Google Cloud Translation** (supports LB; 500,000 characters/month free): console.cloud.google.com > new project >
     enable **Cloud Translation API** > Credentials > **Create API key** > restrict it to Cloud Translation API
     and HTTP referrer `https://accl.librenxt.eu/*` (plus the workers.dev URL).
   - Or **Anthropic (Claude)**: console.anthropic.com > API keys. Paid per use; usually better wording, incl. LB.
   - DeepL is not offered by Sveltia (and has no Luxembourgish).
2. In `/admin/`: open an entry, switch on the target languages (EN, DE, NL, LB) in the language menu.
3. Click the **Translate** button in the pane header (fills empty fields from French), or the button
   next to one field to redo just that field. Pick the service, paste the key once.
4. Review and **Save**.

Notes: LB machine output needs a native speaker's check before publishing. Each browser needs the key once
(the secretary too). Dates, photos and prices are copied, not translated.

## 7. Membership e-form
The form on `/xx/membership/` posts to the Worker (`worker/index.ts`), which e-mails each application
to `MAIL_TO` (set in `wrangler.jsonc`, now the club iCloud address). No PDF anymore.

1. **Email sending:** Cloudflare dashboard > **Email Service** (Compute & AI > Email) > onboard domain `librenxt.eu`
   (adds DNS records; sender is `noreply@librenxt.eu`). On the Workers Free plan the recipient must be verified:
   add `andrecitroenclub@icloud.com` as destination address and click the link in the verification mail.
2. **Spam protection (Turnstile):** dashboard > **Turnstile** > Add widget, hostname `accl.librenxt.eu`
   (+ workers.dev URL), mode Managed.
   - Site key: paste in the CMS > Réglages du club > "Clé Turnstile" (or `src/data/settings.json`).
   - Secret key: Worker > Settings > Variables and Secrets > Add > type **Secret**, name `TURNSTILE_SECRET`.
   Until both are set, the form works with only the hidden honeypot field against bots.
3. Test: send the form, you land on `/xx/membership/thanks/`. Failures go to `/xx/membership/error/`;
   see Worker > Logs.

To change the recipient, edit `MAIL_TO` in `wrangler.jsonc` (and verify the new address).
At go-live on andre-citroen-club.lu, change `MAIL_FROM` and `allowed_sender_addresses` to that domain.
