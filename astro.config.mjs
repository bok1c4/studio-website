import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

const OLD_AREAS = {
  'technology-software': { tab: 'web', services: ['it-consulting', 'websites', 'business-applications', 'apps', 'online-services'] },
  'ai-systems': { tab: 'ai', services: ['ai-automation', 'chatbots', 'document-ai', 'knowledge-assistant', 'personal-ai', 'ai-infrastructure'] },
  'infrastructure-security': { tab: 'infra', services: ['devops-cloud', 'security', 'privacy-homelab', 'digital-safety'] },
};
function oldAreaRedirects() {
  const out = {};
  for (const lang of ['en', 'sr']) {
    const to = `/${lang}/services/software-engineering/`;
    for (const [area, { tab, services }] of Object.entries(OLD_AREAS)) {
      out[`/${lang}/services/${area}/`] = `${to}#${tab}`;
      for (const slug of services) {
        // Online payments became part of websites and apps.
        const destination = slug === 'online-services' ? 'websites' : slug === 'privacy-homelab' ? 'privacy-setup' : slug;
        out[`/${lang}/services/${area}/${slug}/`] = `${to}${destination}/`;
      }
    }
    out[`${to}privacy-homelab/`] = `${to}privacy-setup/`;
  }
  return out;
}

// The site's address, for canonical links, the sitemap and share images
// (src/data/site.ts reads it from here). kibnet.rs is the studio's domain,
// registered on 2026-12-24 (STATUS.md).
// SITE_URL at build time replaces it, so a host such as Railway sets the
// address in one place, the same variable the server reads for its links.
const SITE = process.env.SITE_URL || 'https://kibnet.rs';
// The address Railway gives a service (name.up.railway.app). It is known at
// build time, and the site answers to it before its own domain is attached.
const RAILWAY_HOST = process.env.RAILWAY_PUBLIC_DOMAIN;

export default defineConfig({
  site: SITE,
  // The server trusts the Host header only for these names. Without it Astro
  // sees every request as coming to "localhost" and refuses same-site form
  // posts (/api/files/, /api/brief/) with 403. Behind nginx, pass the real
  // host: `proxy_set_header Host $host;`.
  security: {
    allowedDomains: [
      { hostname: new URL(SITE).hostname, protocol: 'https' },
      { hostname: `www.${new URL(SITE).hostname}`, protocol: 'https' },
      ...(RAILWAY_HOST ? [{ hostname: RAILWAY_HOST, protocol: 'https' }] : []),
      { hostname: 'localhost' },
      { hostname: '127.0.0.1' },
    ],
  },
  trailingSlash: 'always',
  // Pages are static; only /api/demo runs on the server (it calls the AI model).
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  // Software, AI and infrastructure became one area (with tabs); old links keep working.
  redirects: oldAreaRedirects(),
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', sr: 'sr' } }, // the same codes as the pages' own hreflang links (src/i18n)
      // Pages that say noindex stay out of the sitemap: the private lab (only
      // reachable through links the studio sends), the links page and the
      // root address, which only forwards to a language.
      filter: (page) => !page.includes('/lab/') && !page.includes('/links/') && new URL(page).pathname !== '/',
    }),
  ],
});
