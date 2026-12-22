/**
 * Canonical public origin, used for sitemap, robots and metadataBase.
 * NEXT_PUBLIC_SITE_URL may override it, but a *.vercel.app value (preview deploys, or a
 * stale env var) is ignored so Google never sees the deployment URL as canonical.
 */
const CANONICAL = 'https://www.drinktransform.com';
const raw = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');
export const SITE_URL = raw && !/vercel\.app/i.test(raw) ? raw : CANONICAL;
