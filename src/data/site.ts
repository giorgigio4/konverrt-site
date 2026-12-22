// Every number on the site must trace to konverrt-system/notes/site-rebuild/claims.md
export const site = {
  name: 'Konverrt',
  url: 'https://konverrt.com',
  email: 'hello@konverrt.com',
  founder: 'Giorgi Bezhanishvili',
  founderShort: 'Gio Bezhanishvili',
  regNumber: '01008034179',
  address: { street: 'Aleksidze St 1', city: 'Tbilisi', country: 'Georgia', countryCode: 'GE' },
  youtube: 'https://www.youtube.com/channel/UC7fcqhTDCKfEsIfjUq94RbQ',
  linkedin: 'https://www.linkedin.com/company/konverrtagency',
  founderLinkedin: 'https://www.linkedin.com/in/gio-bezhanishvili',
  calendly: 'https://calendly.com/gio-bezhanishvili/30-minute-discovery-call',
  ga4: 'G-GV3ZP0K8YW',
  fbPixel: '1119933531933605',
  price: { min: 300, max: 1000, currency: 'USD', unit: 'introduction' },
  // Gio 2026-12-22: everyone starts with 5; after that, batches of 10 at the same price per introduction.
  firstBatch: 5,
  nextBatch: 10,
  offerName: 'Off-Market Introductions Batch',
  // Price per introduction by the EBITDA of the companies in the buy box (Gio 2026-12-08).
  tiers: [
    { band: 'Under $500K', price: 300 },
    { band: '$500K to $1M', price: 350 },
    { band: '$1M to $2M', price: 500 },
    { band: '$2M to $3M', price: 650 },
    { band: '$3M to $5M', price: 800 },
    { band: '$5M and up', price: 1000 },
  ],
};

export const stats = [
  { value: '1,000+', label: 'engaged owners forwarded to clients' },
  { value: '$700M+', label: 'combined revenue of the owner-run companies we forwarded' },
  { value: '50+', label: 'firms we have run outreach for' },
];

export const nav = [
  { href: '/how-it-works/', label: 'How it works' },
  { href: '/results/', label: 'Results' },
  { href: '/pricing/', label: 'Pricing' },
  { href: '/blog/', label: 'Blog' },
  { href: '/faq/', label: 'FAQ' },
];

export const cta = { href: '/apply/', label: 'See 2 owners in your buy box' };
