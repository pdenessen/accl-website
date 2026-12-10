// Cloudflare Worker: serves the static site (dist/) and handles the membership form.
// Only /api/* reaches this code; everything else is served straight from the assets.

interface Env {
  ASSETS: Fetcher;
  EMAIL?: SendEmail;
  MAIL_FROM: string; // sender on a domain onboarded to Cloudflare Email Service
  MAIL_TO: string; // club address, must be a verified destination on the Free plan
  TURNSTILE_SECRET?: string; // secret: npx wrangler secret put TURNSTILE_SECRET
}

const LANGS = ['fr', 'lb', 'en', 'de', 'nl'];
const FIELDS: Array<[string, string, boolean, number]> = [
  // name, label in the e-mail, required, max length
  ['first_name', 'Prénom', true, 80],
  ['last_name', 'Nom', true, 80],
  ['street', 'Adresse', true, 160],
  ['postcode', 'Code postal', true, 20],
  ['town', 'Localité', true, 80],
  ['country', 'Pays', false, 60],
  ['email', 'E-mail', true, 120],
  ['phone', 'Téléphone', false, 40],
  ['cars', 'Citroën(s)', false, 500],
  ['message', 'Message', false, 2000],
];

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/membership' && request.method === 'POST') return membership(request, env, url);
    if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;

async function membership(request: Request, env: Env, url: URL): Promise<Response> {
  const form = await request.formData();
  const get = (k: string) => String(form.get(k) ?? '').trim();
  const lang = LANGS.includes(get('lang')) ? get('lang') : 'fr';
  const back = (status: string) => Response.redirect(new URL(`/${lang}/membership/${status}/`, url).toString(), 303);

  // Honeypot: bots fill the hidden "website" field. Pretend success.
  if (get('website')) return back('thanks');

  if (env.TURNSTILE_SECRET) {
    const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: get('cf-turnstile-response'),
        remoteip: request.headers.get('CF-Connecting-IP') ?? '',
      }),
    });
    const result = (await check.json()) as { success: boolean };
    if (!result.success) return back('error');
  }

  for (const [name, , required, max] of FIELDS) {
    const v = get(name);
    if ((required && !v) || v.length > max) return back('error');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email')) || get('consent') !== 'yes') return back('error');

  const lines = FIELDS.map(([name, label]) => `${label}: ${get(name) || '-'}`);
  lines.push(`Langue du site: ${lang.toUpperCase()}`, 'Consentement RGPD: oui', `Reçu le: ${new Date().toISOString()}`);
  const text = `Nouvelle demande d'adhésion via le site\n\n${lines.join('\n')}\n`;

  if (!env.EMAIL) {
    console.error('membership: EMAIL binding missing', text);
    return back('error');
  }
  try {
    await env.EMAIL.send({
      from: { name: 'Site ACCL', email: env.MAIL_FROM },
      to: env.MAIL_TO,
      replyTo: get('email'),
      subject: `Demande d'adhésion: ${get('first_name')} ${get('last_name')}`,
      text,
    });
  } catch (err) {
    console.error('membership: send failed', err);
    return back('error');
  }
  return back('thanks');
}
