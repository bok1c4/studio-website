// The GitHub documents the assistant may quote. Nothing else is ever fetched,
// and removing an entry hides it from answers at once, before the next refresh.
//
// Every entry must be a public repository whose files the owner approved for
// visitors. Client and employer material never goes here.
export const approvedSources = [
  {
    repository: 'bok1c4/scout',
    name: 'Scout',
    paths: ['README.md'],
    about: {
      en: 'Scout is our local tool that helps pick which GitHub pull request to turn into an AI training task, and shows the reason for every verdict.',
      sr: 'Scout je naš lokalni alat koji pomaže da izaberemo GitHub pull request za zadatak za obuku AI-ja i uz svaku ocenu pokazuje razlog.',
    },
    words: 'scout github pull request helix micro1',
  },
  {
    repository: 'bok1c4/cross-shop',
    name: 'cross-shop',
    paths: ['README.md'],
    about: {
      en: 'cross-shop is a product search across Amazon, eBay and Shein that groups listings of the same product.',
      sr: 'cross-shop je pretraga proizvoda na Amazonu, eBay-u i Shein-u koja grupiše oglase za isti proizvod.',
    },
    words: 'crossshop amazon ebay shein searchapi',
  },
  {
    repository: 'bok1c4/website-scraper',
    name: 'website-scraper',
    paths: ['README.md'],
    about: {
      en: 'website-scraper is a Go service that opens a page in headless Chrome, takes screenshots as it scrolls and returns the image links.',
      sr: 'website-scraper je Go servis koji otvara stranicu u Chrome-u bez prozora, snima ekran dok skroluje i vraća linkove do slika.',
    },
    words: 'scraper chromedp insightify',
  },
];
