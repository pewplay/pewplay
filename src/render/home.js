// Home page: titolo breve, filtri per categoria, griglia di tutti i giochi.
// La ricerca sta nell'intestazione (layout.js) e qui filtra la griglia mentre si scrive.
import { esc } from '../util.js';
import { T } from '../strings.js';
import { layout, header, footer, previewBar, picture, ICONS, wideCards } from './layout.js';

// Filtri di categoria visibili in home prima di "+N more"
const HOME_CHIPS_SHOWN = 8;
// Griglia a colonne automatiche: card tra ~150 e ~240px, sul telefono metà schermo.
const CARD_SIZES = '(min-width:560px) 220px, 48vw';
/** Card quadrata di un gioco (home, categorie, correlati, 404). */
// Card rettangolare: da 1100px usa la copertina (640/1280px, più nitida nel rettangolo grande);
// sotto resta l'immagine quadrata 512px.
const WIDE_MEDIA = '(min-width:1100px)';
const WIDE_SIZES = '360px';
function cardPicture(game, { sizes, lazy, wide }) {
  const alt = T.cardAlt(game.title);
  if (!wide || !game.images.cover) return picture(game.images.preview, { alt, sizes, width: 512, height: 512, lazy });
  const srcset = obj => Object.entries(obj || {}).map(([w, url]) => `${url} ${w}w`).join(', ');
  const cov = game.images.cover, pre = game.images.preview;
  const widths = Object.keys(pre.webp).map(Number).sort((a, b) => a - b);
  return '<picture>'
    + (Object.keys(cov.avif || {}).length ? `<source media="${WIDE_MEDIA}" type="image/avif" srcset="${srcset(cov.avif)}" sizes="${WIDE_SIZES}">` : '')
    + `<source media="${WIDE_MEDIA}" type="image/webp" srcset="${srcset(cov.webp)}" sizes="${WIDE_SIZES}">`
    + (Object.keys(pre.avif || {}).length ? `<source type="image/avif" srcset="${srcset(pre.avif)}" sizes="${sizes}">` : '')
    + `<img src="${pre.webp[widths[widths.length - 1]]}" srcset="${srcset(pre.webp)}" sizes="${sizes}" alt="${esc(alt)}" width="512" height="512"${lazy ? ' loading="lazy" decoding="async"' : ''}></picture>`;
}

export function gameCard(game, { lazy = true, sizes = CARD_SIZES, filterable = false, wide = false } = {}) {
  const badges = [
    game.draft ? `<span class="badge badge--draft">${esc(T.badgeDraft)}</span>` : '',
    game.isNew ? `<span class="badge">${esc(T.badgeNew)}</span>` : '',
  ].join('');
  const data = filterable
    ? ` data-category="${esc(game.category)}" data-search="${esc([game.title, game.category, ...game.tags].join(' ').toLowerCase())}"`
    : '';
  return `<a href="/${game.slug}/" class="game-card"${data}>
      <div class="game-card__media">
        ${cardPicture(game, { sizes, lazy, wide })}
        <span class="game-card__shade"></span>
        ${badges ? `<span class="game-card__badges">${badges}</span>` : ''}
      </div>
      <div class="game-card__body"><span class="game-card__name">${esc(game.title)}</span><span class="game-card__category">${esc(game.category)}</span></div>
    </a>`;
}

/**
 * Testo in fondo alla home: chi siamo, come funzionano i giochi, link alle categorie.
 * I numeri (giochi, categorie) vengono dai dati, così il testo resta sempre vero.
 */
function homeAbout(site, games, categories) {
  if (!games.length) return '';
  const name = esc(site.config.name);
  const github = site.config.github?.org ? `https://github.com/${encodeURIComponent(site.config.github.org)}` : '';
  const catLinks = categories.map(cat => `<a href="/${cat.slug}/">${esc(cat.label || cat.name)}</a>`).join(', ');
  const multi = (site.collections || [])[0];
  return `<section class="home-about" aria-labelledby="home-about-h">
      <h2 id="home-about-h">${esc(T.homeAboutTitle(site.config.name))}</h2>
      <p>${name} is a collection of ${games.length} free games that you play directly in your web browser. There is nothing to download or install and no account to create: open a game, press Play and you are in. Every game works on computers, tablets and phones, with keyboard, mouse or touch controls.</p>
      <p>All the games on ${name} are made in-house${site.config.privacy?.controllerName ? ` by ${esc(site.config.privacy.controllerName)}, who created and runs the site` : ''}. Each one is designed and built from scratch, tested on different devices and improved after release${github ? `, and the source code of every game is public on <a href="${github}" rel="noopener">GitHub</a>` : ''}. New games are added regularly and are marked with a <strong>New</strong> badge.</p>
      <p>Every game has its own page that explains how to play, which controls to use, a few tips to get better and answers to common questions, so you know what to expect before you start.${multi ? ` Some games can be played with friends: you will find them in <a href="/${multi.slug}/">${esc(multi.label)}</a>.` : ''}</p>
      ${catLinks ? `<p>Browse by category: ${catLinks}.</p>` : ''}
      <p><a href="/about/">${esc(T.homeAboutMore)}</a></p>
    </section>`;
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

  const body = `
  ${header(site, { liveSearch: true })}
  <main id="main" class="home">
    ${previewBar(site)}
    <section class="intro">
      <h1>${esc(T.homeHeading)}</h1>
      <p>${esc(T.homeIntro(games.length))}</p>
    </section>
    <section class="library" aria-labelledby="games-heading">
      <div class="library-head">
        <h2 id="games-heading">${esc(T.allGames)}</h2>
        <p id="result-count" aria-live="polite" data-format="${esc(JSON.stringify(T.countWords))}">${esc(T.gamesCount(games.length))}</p>
      </div>
      ${games.length ? `<div class="category-row" id="category-row" role="group" aria-label="${esc(T.filterLabel)}">${chips}</div>` : ''}
      <div class="grid" id="grid">
        ${games.map((g, i) => gameCard(g, { lazy: i > 11, filterable: true, wide: wideCards(site) })).join('')}
        ${games.length
    ? `<div class="no-results" id="no-results" hidden><strong>${esc(T.noResults)}</strong>${esc(T.tryAnother)}</div>`
    : `<div class="no-results"><strong>${esc(T.emptyTitle)}</strong>${esc(T.emptyText)}</div>`}
      </div>
    </section>
    ${homeAbout(site, games, categories)}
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
