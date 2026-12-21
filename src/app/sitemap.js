const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://drinktransform.com';

export default function sitemap() {
  const now = new Date();
  const pages = [
    ['', 1, 'weekly'], ['/product', 0.9, 'weekly'], ['/about', 0.7, 'monthly'], ['/stores', 0.7, 'weekly'], ['/distributors', 0.7, 'monthly'], ['/athletes', 0.6, 'monthly'],
    ['/faq', 0.6, 'monthly'], ['/contact', 0.5, 'yearly'], ['/privacy', 0.2, 'yearly'], ['/terms', 0.2, 'yearly'], ['/refund', 0.2, 'yearly'],
  ];
  return pages.map(([path, priority, changeFrequency]) => ({ url: `${base}${path}`, lastModified: now, changeFrequency, priority }));
}
