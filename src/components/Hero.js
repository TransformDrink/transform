/** Home hero: headline left, Citrus Blue splash shot right (square crop on phones). */
const CHIPS = ['100 mg caffeine', '100 mg L-Theanine', '0 g sugar', 'Electrolytes'];

export default function Hero() {
  return (
    <section id="hero" className="splash" aria-labelledby="hero-h">
      <div className="hs-wrap">
        <div className="hs-copy">
          <span className="k hs-k">{"Performance energy · Citrus Blue · 330 ml"}</span>
          <h1 id="hero-h" className="hs-h">
            <span className="l1">{"Engineered for athletes."}</span>
            <span className="l2">{"Designed for performance."}</span>
          </h1>
          <p className="hs-tag">{"Performance fuel. Beyond stimulation."}</p>
          <p className="hs-sub">{"A purpose-built formula designed around the demands of training. Steady focus for the session, no crash after."}</p>
          <div className="hs-ctas">
            <a className="btn lg" href="/product">{"Shop packs"}</a>
            <a className="btn lg ghost" href="#before">{"Performance over stimulation"}</a>
          </div>
          <ul className="hs-chips" aria-label="Per can">
            {CHIPS.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </div>
        <div className="hs-art" aria-hidden="true">
          <picture>
            <source media="(max-width:760px)" srcSet="/assets/hero-splash.webp" />
            <img src="/assets/hero-splash-wide.webp" alt="" width="760" height="756" fetchPriority="high" decoding="async" />
          </picture>
        </div>
      </div>
    </section>
  );
}
