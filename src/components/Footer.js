import Link from 'next/link';

const YEAR = new Date().getFullYear();

const COLS = [
  {
    title: 'Shop',
    links: [
      ['/product', 'Buy Transform'],
      ['/product', 'Pack of 6 · 12 · 24'],
      ['/product', 'Subscribe & save'],
      ['/#formula', 'What’s in your can'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['/about', 'Why Transform'],
      ['/athletes', 'Athletes'],
      ['/stores', 'Store locator'],
      ['/distributors', 'Distributor Connect'],
      ['/contact', 'Contact us'],
    ],
  },
  {
    title: 'Help',
    links: [
      ['/faq', 'FAQ'],
      ['/dashboard', 'Your account & orders'],
      ['/refund', 'Returns & refunds'],
      ['/distributors', 'Wholesale & partnerships'],
    ],
  },
];

export default function Footer() {
  return (
    <footer id="site-footer">
      <div className="wrap ft-top">
        <div className="ft-brand">
          <Link href="/" className="ft-logo" aria-label="Transform home">
            <img src="/assets/logo.png" alt="" width="26" height="40" />
            <b>TRANSFORM</b>
          </Link>
          <p>
            Performance energy for athletes who train with intent. 100 mg caffeine, 100 mg L-Theanine,
            zero sugar. 330 ml, Citrus Blue.
          </p>
          <ul className="ft-contact">
            <li>
              <a href="mailto:info@drinktransform.com">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>
                info@drinktransform.com
              </a>
            </li>
            <li>
              <a href="https://www.instagram.com/drink_transform/" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>
                @drink_transform
              </a>
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
              Ahmedabad, India
            </li>
          </ul>
        </div>

        {COLS.map((c) => (
          <nav key={c.title} className="ft-col" aria-label={c.title}>
            <h4>{c.title}</h4>
            <ul>
              {c.links.map(([href, label]) => <li key={label}><a href={href}>{label}</a></li>)}
            </ul>
          </nav>
        ))}
      </div>

      <div className="wrap ft-bottom">
        <span>© {YEAR} Transform Performance Energy. All rights reserved.</span>
        <nav className="ft-legal" aria-label="Legal">
          <a href="/privacy">Privacy policy</a>
          <a href="/terms">Terms of service</a>
          <a href="/refund">Refund policy</a>
        </nav>
        <span className="ft-pay">Secure payments by Razorpay · UPI · Cards · Net banking</span>
      </div>
    </footer>
  );
}
