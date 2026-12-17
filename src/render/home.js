// Home page: hero con ricerca, filtri per categoria, griglia di tutti i giochi.
import { esc } from '../util.js';
import { T } from '../strings.js';
import { layout, header, footer, previewBar, picture, ICONS } from './layout.js';

// Filtri di categoria visibili in home prima di "+N more"
const HOME_CHIPS_SHOWN = 8;
// Griglia a colonne automatiche: le card restano tra ~150 e ~260px, sul telefono metà schermo.
const CARD_SIZES = '(min-width:560px) 230px, 48vw';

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
        <span class="game-card__play" aria-hidden="true">${ICONS.play}</span>
      </div>
      <div class="game-card__body"><span class="game-card__name">${esc(game.title)}</span><span class="game-card__category">${esc(game.category)}</span></div>
    </a>`;
}

export function renderHome(site, games) {
  const c = site.config;
  const categories = site.categories || [];
  // Filtri: le categorie con più giochi sono sempre visibili, le altre si aprono con "+N more"
  const hidden = Math.max(0, categories.length - HOME_CHIPS_SHOWN);
  const chips = [['all', T.all], ...categories.map(cat => [cat.name, cat.name])]
    .map(([key, label], i) => `<button class="category-chip${i > HOME_CHIPS_SHOWN ? ' is-extra' : ''}" type="button" data-category="${esc(key)}" aria-pressed="${i === 0}">${esc(label)}</button>`)
    .join('')
    + (hidden ? `<button class="category-chip category-chip--more" type="button" id="chips-more" aria-expanded="false" data-more="${esc(T.moreCategories(hidden))}" data-less="${esc(T.fewerCategories)}">${esc(T.moreCategories(hidden))}</button>` : '');

  const body = `
  ${header(site)}
  <main id="main">
    ${previewBar(site)}
    <section class="hero">
      <div class="hero__inner">
        <div class="eyebrow"><span class="eyebrow-dot"></span>${esc(T.gamesReady(games.length))}</div>
        <h1>${T.heroTitle}</h1>
        <p>${esc(T.heroText)}</p>
      </div>
    </section>
    <div class="search-sticky">
      <form class="search-box" role="search" action="/" method="get" onsubmit="return false">
          ${ICONS.search.replace('<svg', '<svg class="search-icon"')}
          <input type="search" id="search" name="q" placeholder="${esc(T.searchPlaceholder)}" aria-label="${esc(T.searchLabel)}" autocomplete="off">
          <span class="search-kbd" aria-hidden="true">/</span>
        </form>
    </div>
    <section class="library" aria-labelledby="games-heading">
      <div class="library-head">
        <h2 id="games-heading">${esc(T.exploreGames)}</h2>
        <p id="result-count" aria-live="polite" data-format="${esc(JSON.stringify(T.countWords))}">${esc(T.gamesCount(games.length))}</p>
      </div>
      ${games.length ? `<div class="category-row" id="category-row" role="group" aria-label="${esc(T.filterLabel)}">${chips}</div>` : ''}
      <div class="grid" id="grid">
        ${games.map((g, i) => gameCard(g, { lazy: i > 4, filterable: true })).join('')}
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
