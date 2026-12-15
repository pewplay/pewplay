// Anteprima locale della pagina di un gioco del sito (barra in alto, gioco, barra sotto), senza build
// completa e senza sharp: serve per guardare la pagina su telefono con Playwright.
// Uso: node tools/page-preview/page-preview.mjs ../<gioco> /tmp/pagina   → poi servi /tmp/pagina e apri /
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src') + '/';
const gameDir = path.resolve(process.argv[2] || '.');
const outDir = path.resolve(process.argv[3] || 'page-preview-out');
const slug = path.basename(gameDir).toLowerCase();
const { renderGame } = await import(R + 'render/game.js');
const { normalizeGame } = await import(R + 'game-config.js');
const raw = JSON.parse(fs.readFileSync(path.join(gameDir, 'game.json'), 'utf8'));
const g = normalizeGame(raw, { slug });
const set = u => ({ 512: u, 1280: u, 640: u });
const img = { avif: set(`/${slug}/cover.png`), webp: set(`/${slug}/cover.png`), png: set(`/${slug}/cover.png`), jpg: set(`/${slug}/cover.png`), fallback: `/${slug}/cover.png`, src: `/${slug}/cover.png`, w: 1280, h: 720 };
Object.assign(g, { images: { cover: img, preview: { ...img, src: `/${slug}/preview.png` }, shots: [], og: `/${slug}/cover.png`, card: img }, categoryPage: { slug: 'arcade', label: 'Arcade' }, ref: 'preview', sha: 'abcdef1234', updatedAt: '2026-12-12' });
const site = { baseUrl: 'https://www.pewplay.com', config: { name: 'PewPlay', url: 'https://www.pewplay.com', themeColor: '#0a0a0f', github: { org: 'pewplay' } }, isPreview: true, assets: { css: '/site.css', js: '/site.js' }, categories: [], collections: [] };
let out = renderGame(site, g, []);
if (typeof out !== 'string') out = out.html || JSON.stringify(Object.keys(out));
fs.mkdirSync(path.join(outDir, slug, 'play'), { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), out);
for (const f of ['site.css', 'site.js']) fs.copyFileSync(path.join(R, 'assets', f), path.join(outDir, f));
fs.cpSync(gameDir, path.join(outDir, slug, 'play'), { recursive: true, filter: p => !p.includes('/.git') });
for (const f of ['cover.png', 'preview.png']) if (fs.existsSync(path.join(gameDir, f))) fs.copyFileSync(path.join(gameDir, f), path.join(outDir, slug, f));
console.log('pagina pronta in', outDir, '— servila (python3 -m http.server) e apri /');
