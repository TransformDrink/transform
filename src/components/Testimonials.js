import { TESTIMONIALS } from '@/lib/athletes';

/** Athlete testimonials, placed directly after WHY TRANSFORM?. Quotes, names and media live in src/lib/athletes.js. */
export default function Testimonials() {
  return (
    <section id="voices" aria-labelledby="voices-h">
      <div className="wrap">
        <div className="head">
          <span className="k">{"Athlete testimonials"}</span>
          <h2 id="voices-h" className="rv">{"In their words"}</h2>
          <p>{"Athletes across sports who train with Transform, in their own words."}</p>
        </div>
        <ul className="vo-grid">
          {TESTIMONIALS.map((t) => (
            <li key={t.slug} className="vo">
              <div className="ph">
                {t.video ? (
                  <video src={t.video} poster={t.img} muted autoPlay loop playsInline preload="metadata" aria-label={t.name} />
                ) : (
                  <img src={t.img} alt={t.name} loading="lazy" />
                )}
              </div>
              <blockquote>
                <span className="q" aria-hidden="true">{"“"}</span>
                <p>{t.quote}</p>
              </blockquote>
              <footer>
                <b>{t.name}</b>
                <span>{t.event}{" · "}{t.sport}</span>
              </footer>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
