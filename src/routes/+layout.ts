// Every page here is built from data committed to this repo, so none of them
// need a server at request time. Prerendering turns them into static HTML,
// which removes serverless cold starts and lets Vercel serve them from its CDN.
//
// The trade-off is that src/hooks.server.ts no longer runs for these responses,
// so the security headers it sets have moved to vercel.json.
export const prerender = true;
