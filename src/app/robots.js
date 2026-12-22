import { SITE_URL as base } from '@/lib/siteUrl';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/dashboard', '/cart', '/auth/'] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
