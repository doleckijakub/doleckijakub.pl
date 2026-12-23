export const DOMAIN = process.env.NEXT_PUBLIC_DOMAIN ?? "";
const PROTO = DOMAIN.startsWith('localhost') ? 'http' : 'https';

export const API_URL = `${PROTO}://api.${DOMAIN}`;
export const HOME_URL = `${PROTO}://${DOMAIN}`;
export const BLOG_URL = `${PROTO}://blog.${DOMAIN}`;
