# André Citroën Club Lëtzebuerg – website

Static site built with [Astro](https://astro.build), edited with [Sveltia CMS](https://sveltiacms.app), hosted on Cloudflare Workers (static assets).

- Languages: FR (default), LB, EN, DE, NL. URLs: `/fr/…`, `/lb/…`, etc. `/` sends visitors to their browser language.
- A page or event without a translation shows the French text with a "not translated yet" notice. LB pages are not translated yet on purpose (to be written by a native speaker).
- Ads (`src/content/ads`) stay in the seller's language. Shop items and gallery titles are French only.

## Editing (for the secretary)

Go to `https://<site>/admin/`, sign in with GitHub, edit, click **Save**. The site updates about one minute later.

| CMS section | What |
|---|---|
| Agenda | Events. Past events move to "Past" automatically (nightly rebuild). |
| Actualités | News posts |
| Petites annonces | Members' ads. Set "Expire le" so old ads disappear. Tick "Vendu" when sold. |
| Galerie | Photo albums |
| Boutique | Club merchandise |
| Pages | Fixed texts: home, club, membership, contact, privacy |
| Réglages du club | Address, phone, e-mail, fee, IBAN, committee, press links |

## Developer

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # output in dist/
```

Structure:

```
src/content/pages/<lang>/*.md    fixed page texts
src/content/events/<lang>/*.md   events (translated)
src/content/news/<lang>/*.md     news (translated)
src/content/ads/*.md             for-sale ads
src/content/shop/*.yaml          shop items
src/content/gallery/*.yaml       photo albums
src/data/settings.json           club details, committee, press
src/i18n/ui.ts                   menu/button texts in all 5 languages
public/admin/config.yml          CMS configuration
```

### Photos from the old site

Content imported from the WordPress site still links photos on `andre-citroen-club.lu`. Before the old site is switched off, run the **Copy photos from old site** workflow (Actions tab) once, or `npm run media:localize` locally. It downloads them to `public/media/wp/` and rewrites the links.

### Cloudflare Workers settings

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (config in `wrangler.jsonc`)
- Build variable: `NODE_VERSION=22`

Step by step: [docs/DEPLOY.md](docs/DEPLOY.md)
