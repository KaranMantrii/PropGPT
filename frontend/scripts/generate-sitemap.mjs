import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, '../public');
mkdirSync(publicDir, { recursive: true });

const siteUrl = (process.env.SITE_URL || 'https://propgpt.in').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/chat', changefreq: 'daily', priority: '0.9' },
  { path: '/calculator', changefreq: 'weekly', priority: '0.9' }
];

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

const xmlUrls = ROUTES.map(
  (r) => `  <url>
    <loc>${escapeXml(`${siteUrl}${r.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
).join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls}
</urlset>
`;

writeFileSync(resolve(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

writeFileSync(resolve(publicDir, 'robots.txt'), robotsTxt, 'utf8');

console.log(`Generated sitemap.xml (${ROUTES.length} routes) and robots.txt in ${publicDir}`);
