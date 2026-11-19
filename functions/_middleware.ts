// www.konverrt.com -> konverrt.com (301), so search engines see one host, not two copies of every page.
export const onRequest: PagesFunction = async ({ request, next }) => {
  const url = new URL(request.url);
  if (url.hostname === 'www.konverrt.com') {
    url.hostname = 'konverrt.com';
    return Response.redirect(url.toString(), 301);
  }
  return next();
};
