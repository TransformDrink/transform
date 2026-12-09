import PageHero from '@/components/PageHero';

export const metadata = { title: 'Why Transform | Transform Performance Energy', description: 'Why we made Transform: a performance energy drink built for the work behind every breakthrough.' };

export default function About() {
  return (
    <>
      <PageHero kick="Why Transform" title="For the work behind every breakthrough" lead="Every personal best starts before anyone is watching: the early session, the extra rep, the decision to show up again. We made Transform for those moments." img="/assets/ban-gym.webp" />
      <section className="prose-sec">
        <div className="wrap prose">
          <h2>Made for the moment before training</h2>
          <p>Transform is a ready-to-drink performance energy drink for athletes and people who train. It's made for the moment you get ready, focus on your session and begin the work. One 330 ml can. Zero sugar. Citrus Blue.</p>

          <h2>A formula with purpose</h2>
          <p>100 mg caffeine paired with 100 mg L-Theanine for steady, focused energy without the spike-and-crash. Alongside: 3 g L-Citrulline, 2 g Beta-Alanine, 1 g L-Tyrosine, 660 mg Taurine, Vitamins B6 and B12, and sodium and potassium electrolytes. Every ingredient has a job.</p>
          <div className="spec-grid">
            {[['100 mg', 'Caffeine'], ['100 mg', 'L-Theanine'], ['3 g', 'L-Citrulline'], ['2 g', 'Beta-Alanine'], ['1 g', 'L-Tyrosine'], ['660 mg', 'Taurine'], ['B6 + B12', 'Vitamins'], ['Na + K', 'Electrolytes']].map(([v, k]) => (
              <div key={k}><b>{v}</b><span>{k}</span></div>
            ))}
          </div>

          <h2>Performance over stimulation</h2>
          <p>Performance isn't about turning everything up. It's about meeting the moment with focus, intention, and control. Transform is built around a more considered idea of energy: enough to do the work well, never so much that it does the work for you.</p>

          <h2>Built around athletes</h2>
          <p>From the gym to the track, the court and beyond, Transform is for people who train with intent. Different sports. Different goals. A shared commitment to the work. Transform Athletes is how we back them — if you compete and train seriously, <a href="/contact">get in touch</a>.</p>

          <h2>Made in Ahmedabad</h2>
          <p>Transform is a partnership firm based in Ahmedabad, Gujarat, founded in 2024 by two athletes who couldn't find an energy drink that respected the work. Questions, wholesale or partnerships: <a href="mailto:info@drinktransform.com">info@drinktransform.com</a>.</p>

          <p className="sig">For the work. With intention.</p>
          <div className="ctas"><a className="btn lg" href="/#buy">Shop packs</a><a className="btn lg ghost-dark" href="/#formula">Explore the formula</a></div>
        </div>
      </section>
    </>
  );
}
