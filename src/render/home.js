// Home page: titolo breve, copertine grandi in apertura, filtri per categoria, griglia di tutti i giochi.
// La ricerca sta nell'intestazione (layout.js) e qui filtra la griglia mentre si scrive.
import { esc } from '../util.js';
import { T } from '../strings.js';
import { layout, header, footer, previewBar, picture, ICONS } from './layout.js';

// Filtri di categoria visibili in home prima di "+N more"
const HOME_CHIPS_SHOWN = 8;
// Griglia a colonne automatiche: card tra ~150 e ~240px, sul telefono metà schermo.
const CARD_SIZES = '(min-width:560px) 220px, 48vw';
// Giochi in apertura ("Today's picks"): 4 copertine grandi che cambiano ogni giorno.
// Non ripetono l'inizio della griglia: si escludono i giochi in evidenza, i nuovi e i primi in elenco.
// Il gruppo di candidati alterna le categorie, così 4 giochi consecutivi sono di categorie diverse;
// La scelta si fa alla build (niente JavaScript): la build notturna pubblica ogni giorno i 4 successivi.
const SPOTLIGHT = 4;
const SPOTLIGHT_POOL = 28;       // 7 giorni di giochi diversi prima di ricominciare
const GRID_TOP = 14;             // i primi giochi della griglia (circa due righe) non vanno in apertura
const DAY = 86400000;

function spotlightPool(games) {
  const skip = new Set(games.slice(0, GRID_TOP));
  const rest = games.filter(g => !skip.has(g) && !g.featured && !g.isNew && !g.draft);
  const src = rest.length >= SPOTLIGHT ? rest : games;
  // giro tra le categorie: una per categoria, poi si ricomincia
  const byCat = new Map();
  for (const g of src) { if (!byCat.has(g.category)) byCat.set(g.category, []); byCat.get(g.category).push(g); }
  const lists = [...byCat.values()];
  const out = [];
  for (let i = 0; out.length < SPOTLIGHT_POOL && lists.some(l => l.length); i++) {
    const l = lists[i % lists.length];
    if (l.length) out.push(l.shift());
  }
  return out;
}

function spotlightCard(game, i) {
  return `<a href="/${game.slug}/" class="spot">
        ${picture(game.images.cover, { alt: T.cardAlt(game.title), sizes: '(min-width:1100px) 25vw, (min-width:700px) 50vw, 84vw', width: 1280, height: 720, lazy: i > 1, priority: i === 0, className: 'spot__img' })}
        <span class="spot__text"><span class="spot__name">${esc(game.title)}</span><span class="spot__cat">${esc(game.category)}</span></span>
        <span class="spot__play">${ICONS.play}<span>${esc(T.playNowShort)}</span></span>
      </a>`;
}

/** Card quadrata di un gioco (home, categorie, correlati, 404). */
export function gameCard(game, { lazy = true, sizes = CARD_SIZES, filterable = false } = {}) {
  const badges = [
    game.draft ? `<span class="badge badge--draft">${esc(T.badgeDraft)}</span>` : '',
    game.isNew ? `<span class="badge">${esc(T.badgeNew)}</span>` : '',
  ].join('');
  const data = filterable
    ? ` data-category="${esc(game.category)}" data-search="${esc([game.title, game.category, ...game.tags].join(' ').toLowerCase())}"`
    : '';
  return `<a href="/${game.slug}/" class="game-card"${data}>
      <div class="game-card__media">
        ${picture(game.images.preview, { alt: T.cardAlt(game.title), sizes, width: 512, height: 512, lazy })}
        <span class="game-card__shade"></span>
        ${badges ? `<span class="game-card__badges">${badges}</span>` : ''}
      </div>
      <div class="game-card__body"><span class="game-card__name">${esc(game.title)}</span><span class="game-card__category">${esc(game.category)}</span></div>
    </a>`;
}

export function renderHome(site, games) {
  const c = site.config;
  const categories = site.categories || [];
  // Filtri: le categorie con più giochi sono sempre visibili, le altre si aprono con "+N more"
  const hidden = Math.max(0, categories.length - HOME_CHIPS_SHOWN);
  const chips = [['all', T.all, games.length], ...categories.map(cat => [cat.name, cat.name, cat.games ? cat.games.length : 0])]
    .map(([key, label, n], i) => `<button class="category-chip${i > HOME_CHIPS_SHOWN ? ' is-extra' : ''}" type="button" data-category="${esc(key)}" aria-pressed="${i === 0}">${esc(label)}${n ? `<span class="chip-n">${n}</span>` : ''}</button>`)
    .join('')
    + (hidden ? `<button class="category-chip category-chip--more" type="button" id="chips-more" aria-expanded="false" data-more="${esc(T.moreCategories(hidden))}" data-less="${esc(T.fewerCategories)}">${esc(T.moreCategories(hidden))}</button>` : '');
  // i 4 del giorno della build (UTC): ogni giorno i 4 successivi del giro
  const pool = games.length >= 8 ? spotlightPool(games) : [];
  const first = pool.length ? (Math.floor(Date.now() / DAY) * SPOTLIGHT) % pool.length : 0;
  const spot = pool.length ? Array.from({ length: Math.min(SPOTLIGHT, pool.length) }, (_, k) => pool[(first + k) % pool.length]) : [];

  const body = `
  ${header(site, { liveSearch: true })}
  <main id="main" class="home">
    ${previewBar(site)}
    <section class="intro">
      <h1>${esc(T.homeHeading)}</h1>
      <p>${esc(T.homeIntro(games.length))}</p>
    </section>
    ${spot.length ? `<section class="spotlight" aria-labelledby="spot-h">
      <h2 class="spotlight__title" id="spot-h">${esc(T.spotlight)}</h2>
      <div class="spotlight__row">
      ${spot.map(spotlightCard).join('\n      ')}
      </div>
    </section>` : ''}
    <section class="library" aria-labelledby="games-heading">
      <div class="library-head">
        <h2 id="games-heading">${esc(T.allGames)}</h2>
        <p id="result-count" aria-live="polite" data-format="${esc(JSON.stringify(T.countWords))}">${esc(T.gamesCount(games.length))}</p>
      </div>
      ${games.length ? `<div class="category-row" id="category-row" role="group" aria-label="${esc(T.filterLabel)}">${chips}</div>` : ''}
      <div class="grid" id="grid">
        ${games.map((g, i) => gameCard(g, { lazy: i > 11, filterable: true })).join('')}
        ${games.length
    ? `<div class="no-results" id="no-results" hidden><strong>${esc(T.noResults)}</strong>${esc(T.tryAnother)}</div>`
    : `<div class="no-results"><strong>${esc(T.emptyTitle)}</strong>${esc(T.emptyText)}</div>`}
      </div>
    </section>
  </main>
  ${footer(site)}`;

  const homeUrl = `${site.baseUrl}/`;
  return layout(site, {
    path: '/',
    title: T.homeTitle(c.name, c.tagline),
    ogTitle: `${c.name} – ${c.tagline}`,
    description: c.description,
    ogImage: site.homeOg,
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'WebSite', name: c.name, url: homeUrl, description: c.description, inLanguage: 'en',
        potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${homeUrl}?q={search_term_string}` }, 'query-input': 'required name=search_term_string' },
      },
      {
        '@context': 'https://schema.org', '@type': 'Organization', name: c.name, url: homeUrl,
        logo: `${site.baseUrl}/android-chrome-512x512.png`, email: c.contactEmail,
      },
      {
        '@context': 'https://schema.org', '@type': 'ItemList', name: c.tagline, numberOfItems: games.length,
        itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.baseUrl}/${g.slug}/`, name: g.title })),
      },
    ],
    body,
  });
}
