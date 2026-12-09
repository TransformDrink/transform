import Link from 'next/link';

const YEAR = new Date().getFullYear();

const COLS = [
  {
    title: 'Shop',
    links: [
      ['/#buy', 'Buy Transform'],
      ['/#buy', 'Pack of 6 · 12 · 24'],
      ['/#buy', 'Subscribe & save'],
      ['/#formula', 'What’s in your can'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['/about', 'Why Transform'],
      ['/#philosophy', 'Our philosophy'],
      ['/#athletes', 'Athletes'],
      ['/contact', 'Contact us'],
    ],
  },
  {
    title: 'Help',
    links: [
      ['/faq', 'FAQ'],
      ['/dashboard', 'Your account & orders'],
      ['/refund', 'Returns & refunds'],
      ['/contact', 'Wholesale & partnerships'],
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
            <li><a href="mailto:info@drinktransform.com">info@drinktransform.com</a></li>
            <li><a href="https://www.instagram.com/drink_transform/" target="_blank" rel="noopener">Instagram · @drink_transform</a></li>
            <li>Ahmedabad, India</li>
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
