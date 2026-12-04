// www.konverrt.com -> konverrt.com (301), so search engines see one host, not two copies of every page.
// Renamed pages -> their new URL (301), so old links, decks and search results keep working.
const MOVED: Record<string, string> = {
  '/results/buy-side-acquisition-mandate/': '/results/logistics-acquisition-search/',
  '/results/wa-business-broker/': '/results/washington-business-broker-seller-leads/',
  '/results/midwest-ma-advisor/': '/results/midwest-sell-side-ma-deal-flow/',
  '/results/new-york-ma-advisory/': '/results/new-york-sell-side-ma-deal-flow/',
};

export const onRequest: PagesFunction = async ({ request, next }) => {
  const url = new URL(request.url);
  let moved = false;
  if (url.hostname === 'www.konverrt.com') { url.hostname = 'konverrt.com'; moved = true; }
  const key = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
  if (MOVED[key]) { url.pathname = MOVED[key]; moved = true; }
  if (moved) return Response.redirect(url.toString(), 301);
  return next();
};
