// Testi dell'interfaccia del sito (in inglese), categorie standard e testi delle pagine di categoria.

export const T = {
  heroTitle: 'Play free browser games. <span>Instantly.</span>',
  heroText: 'No downloads, no installs and no sign-ups. Pick a game and start playing right in your browser.',
  gamesReady: n => (n ? `${n} ${n === 1 ? 'game' : 'games'} ready to play` : 'New games coming soon'),
  emptyTitle: 'No games yet',
  emptyText: 'New games are on the way. Check back soon!',
  searchPlaceholder: 'Search games',
  searchLabel: 'Search games',
  homeHeading: 'Free games to play in your browser',
  homeIntro: n => `${n} games, no downloads and no sign-ups. Pick one and play.`,
  allGames: 'All games',
  exploreGames: 'Explore games',
  seeAll: 'See all',
  countWords: ['game', 'games'],
  gamesCount: n => `${n} ${n === 1 ? 'game' : 'games'}`,
  noResults: 'No games found',
  tryAnother: 'Try another search or category.',
  filterLabel: 'Filter by category',
  categoriesLabel: 'Game categories',
  all: 'All',
  badgeNew: 'New',
  badgeDraft: 'Draft',
  previewBadge: 'Preview',
  previewNotice: 'Preview site — built from the preview branches. Not indexed, no ads.',
  play: name => `Play ${name}`,
  playNow: 'Play now',
  home: 'Home',
  backHome: 'Back to home',
  skipToContent: 'Skip to content',
  loading: 'Loading game…',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit fullscreen',
  toggleTheme: 'Toggle theme',
  share: 'Share',
  linkCopied: 'Link copied',
  help: 'How to play',
  close: 'Close',
  about: name => `About ${name}`,
  // Titoli delle sezioni della pagina, con il nome del gioco
  howToPlayTitle: name => `How to play ${name}`,
  controlsTitle: name => `${name} controls`,
  tipsTitle: name => `${name} tips`,
  faqTitle: name => `${name} FAQ`,
  howToPlay: 'How to play',
  controls: 'Controls',
  tips: 'Tips',
  faq: 'FAQ',
  screenshots: 'Screenshots',
  screenshotAlt: (name, n, total) => `${name} screenshot ${n} of ${total}`,
  coverAlt: name => `${name} game cover`,
  cardAlt: name => `${name} game`,
  moreGames: 'More games',
  moreInfo: 'Info & more games',
  backToGame: 'Back to game',
  otherCategories: 'Other categories',
  allCategories: 'All categories',
  allCategoriesTitle: 'All Game Categories',
  categoryGuideTitle: label => `About ${label}`,
  categoryPicks: 'Games to start with',
  homeAboutTitle: name => `About ${name}`,
  homeAboutMore: 'More about us',
  allCategoriesIntro: 'Browse every category of free browser games on PewPlay. Pick a genre and start playing instantly — no downloads, no sign-ups.',
  moreCategories: n => `+${n} more`,
  fewerCategories: 'Show less',
  moreIn: cat => `More ${cat.toLowerCase()} games`,
  allDevices: 'Desktop · Tablet · Mobile',
  allDevicesLong: 'Works on desktop, tablet and mobile — no download needed.',
  pageTitle: (name, category) => (category && category !== 'Other' ? `${name} – Play Free Online ${category} Game` : `${name} – Play Free Online`),
  homeTitle: (siteName, tagline) => `${siteName} – ${tagline}, No Download`,
  categoryTitle: label => `Free ${label} – Play Online, No Download`,
  defaultDescription: name => `Play ${name} for free online — no download needed.`,
  privacy: 'Privacy & Cookies',
  aboutPage: 'About',
  terms: 'Terms of Service',
  contact: 'Contact',
  footerText: 'Free browser games.<br>No downloads. Just play.',
  rotate: 'Rotate your device for the best experience',
  by: 'By',
  updated: 'Updated',
  players: { SinglePlayer: '1 player', MultiPlayer: 'Multiplayer', Both: '1+ players' },
  notFoundText: "This page doesn't exist — but there are plenty of games to play.",
  notFoundTitle: 'Page Not Found',
  notFoundSearch: 'Search for a game',
  tryThese: 'Try one of these',
  player: name => `${name} game player`,
};

// Categorie standard e testi delle loro pagine (/puzzle-games/ …): titolo e introduzione, importanti per Google.
// Per aggiungere una categoria standard basta aggiungerla qui: diventa subito valida per i giochi.
// Un gioco può anche usare una categoria non elencata: funziona lo stesso, con un testo generico e un avviso.
export const CATEGORY_INFO = {
  Action: {
    label: 'Action Games',
    intro: 'Fast reflexes, quick decisions and non-stop movement. Our free action games load instantly in your browser — dodge, shoot, slice and survive without downloading anything.',
    guide: [
      'Action games are all about timing. Most of them start slowly so you can learn the controls, then speed up until every second counts. Play a few short rounds first: you will quickly see which patterns repeat and where the safe spots are.',
      'Every action game on PewPlay works with a keyboard on a computer and with touch controls on phones and tablets. Each game page explains the controls, gives a few tips to survive longer and answers the most common questions.',
    ],
  },
  Arcade: {
    label: 'Arcade Games',
    intro: 'Classic arcade fun, ready in one click. Chase high scores in timeless favorites and new twists on retro gameplay — free to play online on desktop, tablet and mobile.',
    guide: [
      'Arcade games are built around one simple idea and a high score. A round lasts a minute or two, so they are perfect for a short break, but beating your own record can keep you playing much longer.',
      'Many of our arcade games take inspiration from classic coin-op ideas and add their own twist, and many of them remember your best score in your browser so you can try to beat it later. Each game page lists the controls and a few tricks to score more.',
    ],
  },
  Board: {
    label: 'Board Games',
    intro: 'Strategy on a grid: play chess, tic-tac-toe and other board games for free in your browser. No sign-up, no download — just think ahead and make your move.',
    guide: [
      'Board games are about planning ahead. Here you will find classic games with well-known rules, such as checkers, reversi, backgammon, mill and connect-four style games, rebuilt to run in the browser.',
      'Most board games can be played against the computer, and many also support two players on the same device. Each game page explains the rules step by step, so you can start even if you have never played that game before.',
    ],
  },
  Card: {
    label: 'Card Games',
    intro: 'Relax with free online card games like solitaire. Shuffle, stack and clear the table right in your browser, on any device, without installing anything.',
    guide: [
      'Card games range from quiet solitaire variants you play alone to traditional games against the computer. Alongside international classics you will also find Italian games played with the traditional 40-card deck, such as Briscola and Rubamazzo.',
      'Each card game page explains how the deck works, how points are counted and how a hand is played, with tips for beginners.',
    ],
  },
  Casual: {
    label: 'Casual Games',
    intro: 'Short, simple and satisfying: casual games you can pick up in seconds and play for as long as you like. Free, instant and perfect for a quick break.',
    guide: [
      'Casual games are easy to understand in a few seconds: one tap, one swipe or one click is often all you need. There is no complicated setup and no long tutorial, so they are ideal on a phone during a short break.',
      'Even simple games have a little depth. Each game page explains the goal, the controls and some tips to get further, so you can go from your first try to a much better score.',
    ],
  },
  Educational: {
    label: 'Educational Games',
    intro: 'Learn while you play. Free educational games that train math, geometry, colors and logic — great for kids and adults, right in the browser.',
    guide: [
      'Educational games turn practice into play. They focus on skills such as math, geometry, colors, flags and logic, with short rounds that give instant feedback on every answer.',
      'They are suitable for children with a little help from an adult, and for adults who want to keep their mind sharp. Each game page explains what the game trains, how a round works and how to make it easier or harder.',
    ],
  },
  Puzzle: {
    label: 'Puzzle Games',
    intro: 'Train your brain with free puzzle games: numbers, logic, memory and more. Every puzzle runs in your browser and is ready in a click. Scores, settings and progress may be saved in your browser, so you can pick up where you left off. No account is needed.',
    guide: [
      'Puzzle games reward patience more than speed. You will find logic puzzles, sliding and tile puzzles, picture puzzles, sorting and matching games and memory challenges, from relaxing to really tricky.',
      'Most puzzles have several levels that slowly get harder, and you can usually retry a level as many times as you like. Each game page explains the rules and shares strategies for the hardest situations.',
    ],
  },
  Racing: {
    label: 'Racing Games',
    intro: 'Hit the gas with free online racing games. Steer, drift and beat the clock directly in your browser — no download needed.',
    guide: [
      'Racing games are about speed, but also about control. Learn where to slow down, how to take a curve cleanly and when to take a risk to beat the clock or your rivals.',
      'Racing games can be played with the keyboard on a computer and with touch controls on a phone or tablet. Each game page explains the controls and gives tips for faster laps.',
    ],
  },
  Sports: {
    label: 'Sports Games',
    intro: 'Play free sports games online: quick matches, simple controls and plenty of competition, alone or with a friend on the same device.',
    guide: [
      'Sports games bring quick matches of real-world sports to the browser: ball games, golf, tennis, archery, skiing and more. A match takes only a few minutes, so you can play one after another.',
      'Several sports games can be played by two people on the same device, which makes them fun to share. Each game page explains the controls, the scoring and some tips to win more matches.',
    ],
  },
  Word: {
    label: 'Word Games',
    intro: 'Letter by letter: free online word games to guess, build and find words against the clock or a friend. Play instantly in your browser — no download, no sign-up.',
    guide: [
      'Word games test your vocabulary and your speed. Guess a hidden word, find words in a grid of letters or build as many words as you can before time runs out.',
      'The games use English words and are a good way to practise spelling and vocabulary while having fun. Each game page explains the rules and shares tips for finding more words.',
    ],
  },
  Strategy: {
    label: 'Strategy Games',
    intro: 'Plan, adapt and outsmart your opponent. Free strategy games that reward careful thinking, playable instantly in your browser.',
    guide: [
      'Strategy games reward careful thinking more than quick reflexes. Plan your moves, manage your resources and adapt to what your opponent does, whether it is the computer or another player.',
      'Many strategy games have several difficulty levels, so you can start easy and work your way up. Each game page explains the rules and the most useful strategies.',
    ],
  },
  Other: {
    label: 'More Games',
    intro: 'Unique games that do not fit a single category. Discover something different — free to play online, no download needed.',
    guide: [
      'Some games do not fit a single genre: experiments, mixes of different styles and small original ideas. This category collects them so they are easy to find.',
      'Each game page explains what the game is about, how to play and which controls to use.',
    ],
  },
};

// Raccolte trasversali alle categorie: pagine in più, non sostituiscono le categorie
// (un gioco resta nella sua categoria e nel suo indirizzo).
export const MULTIPLAYER_COLLECTION = {
  name: 'Multiplayer',
  slug: 'multiplayer-games',
  label: 'Multiplayer Games',
  intro: 'Play free multiplayer games with friends or with other players online. Share a code to play together or jump into a quick match — no download, no sign-up and no chat, right in your browser.',
  guide: [
      'Multiplayer games let you play with other people. Some are played by two people on the same device, taking turns or sharing the screen; others connect players online with a short room code, so you can invite a friend without creating an account.',
      'To keep things simple and safe there is no chat and no personal profile: you only share the code with the people you want to play with. Each game page explains how to start a match and how many players it supports.',
  ],
};

export const CATEGORIES = Object.keys(CATEGORY_INFO);

export function categoryInfo(category) {
  return CATEGORY_INFO[category] || {
    label: `${category} Games`,
    intro: `Play free ${category.toLowerCase()} games online. Every game runs instantly in your browser on desktop, tablet and mobile — no download needed.`,
  };
}

/**
 * Rende uniforme la categoria scritta in game.json, così varianti dello stesso nome finiscono
 * sempre nella stessa categoria: "puzzle", " Puzzles ", "Puzzle games" → "Puzzle".
 * Una categoria non standard viene scritta con le iniziali maiuscole: "tower defense" → "Tower Defense".
 */
export function normalizeCategory(value) {
  const clean = String(value || '').replace(/\s+/g, ' ').trim().replace(/\s+games?$/i, '').trim();
  if (!clean) return 'Other';
  const key = clean.toLowerCase();
  const std = CATEGORIES.find(c => {
    const k = c.toLowerCase();
    return key === k || key === `${k}s` || key === `${k}es` || key === k.replace(/y$/, 'ies') || `${key}s` === k;
  });
  if (std) return std;
  return clean.split(' ').map(w => (w === w.toLowerCase() ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(' ');
}

/** "Puzzle" → "puzzle-games" (indirizzo della pagina di categoria). */
export function categorySlug(category) {
  return `${category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other'}-games`;
}
