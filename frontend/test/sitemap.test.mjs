import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, '../public');

test('generated sitemap.xml, robots.txt, and sitemap.html exist and include core routes', () => {
  const xmlPath = resolve(publicDir, 'sitemap.xml');
  const robotsPath = resolve(publicDir, 'robots.txt');
  const htmlPath = resolve(publicDir, 'sitemap.html');

  assert.ok(existsSync(xmlPath), 'sitemap.xml should exist');
  assert.ok(existsSync(robotsPath), 'robots.txt should exist');
  assert.ok(existsSync(htmlPath), 'sitemap.html should exist');

  const xml = readFileSync(xmlPath, 'utf8');
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<loc>https:\/\/[^<]+\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/[^<]+\/chat<\/loc>/);
  assert.match(xml, /<loc>https:\/\/[^<]+\/calculator<\/loc>/);
  assert.match(xml, /<loc>https:\/\/[^<]+\/sitemap\.html<\/loc>/);

  const robots = readFileSync(robotsPath, 'utf8');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Sitemap: https:\/\/.+\/sitemap\.xml/);

  const html = readFileSync(htmlPath, 'utf8');
  assert.match(html, /PropGPT Site Map/);
  assert.match(html, /\/calculator/);
  assert.match(html, /Gachibowli/);
});

