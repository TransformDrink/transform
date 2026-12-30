/**
 * Home hero: the campaign banner (dark can close-up, "Drink Transform"), wide on desktop and portrait
 * on phones. The copy lives in the image, so the whole banner links to the product page; the real
 * headline stays in the markup for search engines and screen readers.
 */
const BANNERS = {
  desktop: '/assets/banners/banner-dark-desktop.webp',
  mobile: '/assets/banners/banner-dark-mobile.webp',
};

export default function Hero() {
  return (
    <section id="hero" className="bhero" aria-labelledby="hero-h" style={{ '--bhero-m': `url(${BANNERS.mobile})` }}>
      <h1 id="hero-h" className="sr-only">{"Transform Performance Energy. Engineered for athletes."}</h1>
      <a className="bhero-link" href="/product" aria-label="Drink Transform – shop packs">
        <picture>
          <source media="(max-width:760px)" srcSet={BANNERS.mobile} width="756" height="1344" />
          <img src={BANNERS.desktop} alt="" width="1344" height="756" fetchPriority="high" decoding="async" />
        </picture>
      </a>
    </section>
  );
}
