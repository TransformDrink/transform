const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://drinktransform.com';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/dashboard', '/cart', '/auth/'] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
