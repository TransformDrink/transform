import './globals.css';
import './pages.css';
import Analytics, { GtmNoScript } from '@/components/Analytics';

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://drinktransform.com'),
  title: { default: 'Transform Performance Energy | Citrus Blue', template: '%s' },
  description: 'Performance energy made for athletes who train with intent. 330 ml, zero sugar.',
  // Google Search Console → Settings → Ownership verification → HTML tag (the content="..." value only)
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

/**
 * Root layout: fonts and global styles only. The public site chrome (nav, footer,
 * scroll effects) lives in app/(site)/layout.js; the admin HQ at /admin has its own shell.
 */
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link href="https://api.fontshare.com/v2/css?f[]=general-sans@500,600&display=swap" rel="stylesheet" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=Geist:wght@400;500&family=Geist+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>
        <GtmNoScript />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
