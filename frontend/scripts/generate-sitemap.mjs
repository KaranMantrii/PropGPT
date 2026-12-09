import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEATURED_LOCALITIES, LOCALITIES } from '../src/constants/localities.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, '../public');
mkdirSync(publicDir, { recursive: true });

const siteUrl = (process.env.SITE_URL || 'https://propgpt.in').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const ROUTES = [
  { path: '/', title: 'PropGPT Home — AI Property Valuation Chat', changefreq: 'daily', priority: '1.0', description: 'Conversational AI copilot for Hyderabad flat, villa, and rental valuations with 3 km OSM amenity maps.' },
  { path: '/chat', title: 'AI Valuation Chat', changefreq: 'daily', priority: '0.9', description: 'Multi-turn natural language & Web Speech API valuation assistant.' },
  { path: '/calculator', title: 'Structured Property Price Calculator', changefreq: 'weekly', priority: '0.9', description: 'Direct 3-tab ML valuation form for Flats (XGBoost), Independent Houses (Ranger RF), and Rentals (Ranger RF).' },
  { path: '/sitemap.html', title: 'HTML Site Map & Architecture Directory', changefreq: 'weekly', priority: '0.5', description: 'Human-readable directory of PropGPT routes, API endpoints, and covered Hyderabad localities.' }
];

const API_ENDPOINTS = [
  { method: 'GET', path: '/health', description: 'Backend service health check' },
  { method: 'POST', path: '/chat', description: 'Conversational valuation, slot extraction, market stats & 3 km amenities map' },
  { method: 'POST', path: '/predict/flat', description: 'Direct XGBoost flat purchase price prediction' },
  { method: 'POST', path: '/predict/house', description: 'Direct Ranger RF independent house / villa prediction' },
  { method: 'POST', path: '/predict/rent', description: 'Direct Ranger RF monthly residential rental prediction' },
  { method: 'GET', path: '/__docs__/', description: 'Interactive OpenAPI / Swagger UI (Plumber)' }
];

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function escapeHtml(str) {
  return escapeXml(str);
}

// 1. Generate sitemap.xml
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

// 2. Generate robots.txt
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

writeFileSync(resolve(publicDir, 'robots.txt'), robotsTxt, 'utf8');

// 3. Generate theme-matched sitemap.html
const otherLocalities = LOCALITIES.filter((loc) => !FEATURED_LOCALITIES.includes(loc));

const sitemapHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
    <title>Sitemap — PropGPT Hyderabad Real Estate Intelligence</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
    <style>
      :root {
        --bg-main: #080808;
        --bg-card: #171717;
        --bg-input: #1C1C1C;
        --border: #292929;
        --crimson: #FF1744;
        --ruby: #B00035;
        --text-primary: #F5F5F5;
        --text-secondary: #B3B3B3;
        --text-muted: #777777;
      }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        background: var(--bg-main);
        color: var(--text-primary);
        font-family: 'DM Sans', -apple-system, sans-serif;
        line-height: 1.55;
        padding: 40px 20px 72px;
      }
      .wrap { max-width: 960px; margin: 0 auto; }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 16px;
        padding-bottom: 24px;
        border-bottom: 1px solid var(--border);
        margin-bottom: 32px;
      }
      .brand { display: flex; align-items: center; gap: 12px; }
      .badge {
        width: 36px; height: 36px; border-radius: 9px;
        background: var(--crimson);
        display: flex; align-items: center; justify-content: center;
        font-family: 'Space Grotesk', sans-serif; font-weight: 700; color: #FFF;
      }
      h1, h2 { font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.025em; }
      h1 { font-size: 26px; }
      h2 { font-size: 16px; margin-bottom: 14px; color: var(--text-primary); }
      .meta { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--text-muted); }
      .nav-actions { display: flex; gap: 10px; }
      .btn {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 8px 14px; border-radius: 8px;
        font-size: 13px; font-weight: 600; text-decoration: none;
        border: 1px solid var(--border); background: var(--bg-card); color: var(--text-primary);
      }
      .btn-primary { background: var(--crimson); border-color: transparent; color: #FFF; }
      .btn:hover { border-color: var(--crimson); }
      .section { margin-bottom: 32px; }
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
      .card {
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 16px 18px;
        text-decoration: none;
        color: inherit;
        display: block;
      }
      a.card:hover { border-color: rgba(255, 23, 68, 0.55); background: var(--bg-input); }
      .path { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--crimson); margin-bottom: 6px; }
      .card-title { font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; margin-bottom: 4px; }
      .card-desc { font-size: 12.5px; color: var(--text-secondary); }
      .endpoint-list {
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-radius: 12px;
        overflow: hidden;
      }
      .endpoint-row {
        display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
        padding: 11px 16px; border-bottom: 1px solid var(--border); font-size: 13px;
      }
      .endpoint-row:last-child { border-bottom: none; }
      .method {
        font-family: 'IBM Plex Mono', monospace; font-size: 11px; font-weight: 600;
        padding: 2px 7px; border-radius: 5px;
        background: rgba(255, 23, 68, 0.12); color: var(--crimson);
        border: 1px solid rgba(255, 23, 68, 0.3);
      }
      .ep-path { font-family: 'IBM Plex Mono', monospace; color: var(--text-primary); font-weight: 500; }
      .ep-desc { color: var(--text-secondary); margin-left: auto; font-size: 12.5px; }
      .pills { display: flex; flex-wrap: wrap; gap: 6px; }
      .pill {
        font-size: 12px; padding: 4px 10px; border-radius: 6px;
        background: var(--bg-card); border: 1px solid var(--border); color: var(--text-secondary);
      }
      .pill.featured { border-color: rgba(255, 23, 68, 0.32); color: var(--text-primary); }
    </style>
  </head>
  <body>
    <div class="wrap">
      <header class="header">
        <div class="brand">
          <div class="badge">P</div>
          <div>
            <h1>PropGPT Site Map</h1>
            <div class="meta">Updated ${today} &bull; ${LOCALITIES.length} Hyderabad Localities</div>
          </div>
        </div>
        <div class="nav-actions">
          <a class="btn" href="/sitemap.xml">sitemap.xml</a>
          <a class="btn btn-primary" href="/">Launch PropGPT</a>
        </div>
      </header>

      <section class="section">
        <h2>Application Routes</h2>
        <div class="grid">
          ${ROUTES.map(
            (r) => `<a class="card" href="${escapeHtml(r.path)}">
            <div class="path">${escapeHtml(r.path)}</div>
            <div class="card-title">${escapeHtml(r.title)}</div>
            <div class="card-desc">${escapeHtml(r.description)}</div>
          </a>`
          ).join('\n          ')}
        </div>
      </section>

      <section class="section">
        <h2>Backend Plumber API Endpoints</h2>
        <div class="endpoint-list">
          ${API_ENDPOINTS.map(
            (ep) => `<div class="endpoint-row">
            <span class="method">${escapeHtml(ep.method)}</span>
            <span class="ep-path">${escapeHtml(ep.path)}</span>
            <span class="ep-desc">${escapeHtml(ep.description)}</span>
          </div>`
          ).join('\n          ')}
        </div>
      </section>

      <section class="section">
        <h2>Featured Hyderabad Corridors (${FEATURED_LOCALITIES.length})</h2>
        <div class="pills">
          ${FEATURED_LOCALITIES.map((loc) => `<span class="pill featured">${escapeHtml(loc)}</span>`).join('\n          ')}
        </div>
      </section>

      <section class="section">
        <h2>Additional Registered Localities (${otherLocalities.length})</h2>
        <div class="pills">
          ${otherLocalities.map((loc) => `<span class="pill">${escapeHtml(loc)}</span>`).join('\n          ')}
        </div>
      </section>
    </div>
  </body>
</html>
`;

writeFileSync(resolve(publicDir, 'sitemap.html'), sitemapHtml, 'utf8');

console.log(`Generated sitemap.xml (${ROUTES.length} routes), robots.txt, and sitemap.html (${LOCALITIES.length} localities) in ${publicDir}`);

