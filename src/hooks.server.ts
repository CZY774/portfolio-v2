// Every page in this app is prerendered, so this hook does not run for them:
// they are served as static files from the CDN. It still runs for anything that
// stays dynamic, which today is only /sitemap.xml.
//
// The security headers below are duplicated in vercel.json, which is what
// actually covers the prerendered pages. Change one and change the other.
import type { Handle, RequestEvent } from '@sveltejs/kit';

const rateLimits = new Map<string, { count: number; reset: number }>();

function getClientAddress(event: RequestEvent) {
	try {
		return event.getClientAddress();
	} catch {
		return (
			event.request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
			event.request.headers.get('x-real-ip') ||
			'unknown'
		);
	}
}

export const handle: Handle = async ({ event, resolve }) => {
	const ip = getClientAddress(event);
	const now = Date.now();
	const limit = rateLimits.get(ip);

	if (limit && now < limit.reset) {
		if (limit.count >= 100) {
			return new Response('Too Many Requests', { status: 429 });
		}
		limit.count++;
	} else {
		rateLimits.set(ip, { count: 1, reset: now + 60000 });
	}

	const response = await resolve(event);

	response.headers.set('X-Frame-Options', 'SAMEORIGIN');
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
	response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');

	return response;
};
