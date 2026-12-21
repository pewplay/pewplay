// ============================================================
//  PEWPLAY — CONFIGURAZIONE DEL SITO
//  Tutto quello che serve per personalizzare il sito sta qui.
//  I segreti (token GitHub / Cloudflare) NON vanno qui: stanno
//  nei "Secrets" di GitHub Actions o nel tuo .env locale.
// ============================================================

export default {
  // Nome e indirizzi
  name: 'PewPlay',
  url: 'https://www.pewplay.com',                      // sito pubblico (branch main)
  previewUrl: 'https://preview.pewplay.pages.dev',     // sito di anteprima (branch preview)
  themeColor: '#6C5CE7',
  contactEmail: 'contact@pewplay.com',
  termsUpdated: '2026-12-21', // data dell'ultima revisione delle condizioni d'uso

  // Testi principali (home, link condivisi, manifest)
  tagline: 'Free Online Games',
  description: 'Play the best free online games directly in your browser. No downloads, no installs — just play.',

  // Da dove prendere i giochi
  github: {
    org: 'pewplay',                 // organizzazione GitHub
    previewBranch: 'preview',       // branch che finisce sul sito di anteprima (sito e giochi)
    skipRepos: ['pewplay', '.github'], // repo da ignorare sempre
  },

  // Cloudflare Pages
  cloudflare: {
    pagesProject: 'pewplay',        // nome del progetto Pages
    // Quanti deploy tenere su Cloudflare: i più vecchi vengono cancellati dopo ogni deploy.
    // Il deploy online non viene mai cancellato.
    keepDeployments: { production: 3, preview: 3 },
  },

  // Pubblicità e statistiche (attive SOLO sul sito pubblico, mai in preview)
  adsensePublisherId: 'pub-6003231730369215', // '' per disattivare AdSense
  gaMeasurementId: 'G-QBZWVSXMXL',                        // es. 'G-XXXXXXXXXX'; '' = Analytics disattivato

  // Privacy policy
  privacy: {
    controllerName: 'Alessandro Masone', // persona/azienda che gestisce il sito
    controllerAddress: '',          // indirizzo (consigliato)
    country: 'Italy',               // paese del gestore: legge applicabile nelle condizioni d'uso
    updated: '2026-12-21',          // data ultima revisione della policy
  },

  // Aspetto delle card dei giochi su schermi grandi (computer, da 1100px di larghezza in su).
  // Sul telefono e sui tablet le card restano sempre quadrate.
  cards: {
    largeScreens: 'wide',   // 'wide' = rettangoli orizzontali più grandi · 'square' = quadrati
    wideRatio: '16/9',      // forma dei rettangoli: '16/9', oppure '3/2' (più alti: tagliano meno la copertina)
  },

  // Opzioni di build
  build: {
    concurrency: 6,     // download di giochi in parallelo
    relatedGames: 6,    // quanti "altri giochi" mostrare sotto ogni gioco
    newGameDays: 30,    // per quanti giorni un gioco ha il badge "New" (campo "added")
  },
};
