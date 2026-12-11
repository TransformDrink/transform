import AboutChapters from '@/components/AboutChapters';

export const metadata = { title: 'Why Transform | Transform Performance Energy', description: 'Why we made Transform: a performance energy drink built for the work behind every breakthrough.' };

const CHAPTERS = [
  { kick: 'The moment', title: 'Made for the moment before training', body: "Transform is a ready-to-drink performance energy drink for athletes and people who train. It's made for the moment you get ready, focus on your session and begin the work. One 330 ml can. Zero sugar. Citrus Blue.", img: '/assets/lifestyle.webp', alt: 'Athlete opening a can of Transform before a session', caption: 'Before the session' },
  { kick: 'The formula', title: 'A formula with purpose', body: '100 mg caffeine paired with 100 mg L-Theanine for steady, focused energy without the spike-and-crash. Six performance ingredients and essential electrolytes, every quantity on the label.', img: '/assets/can-shot.webp', alt: 'Transform can on ice', tone: 'blue', facts: [['100 mg', 'Caffeine'], ['100 mg', 'L-Theanine'], ['3 g', 'L-Citrulline'], ['2 g', 'Beta-Alanine'], ['0 g', 'Sugar'], ['Na + K', 'Electrolytes']] },
  { kick: 'The idea', title: 'Performance over stimulation', body: "Performance isn't about turning everything up. It's about meeting the moment with focus, intention and control. Enough to do the work well, never so much that it does the work for you.", img: '/assets/ban-night.webp', alt: 'Athlete training late in the evening', flip: true, caption: 'Any hour' },
  { kick: 'The people', title: 'Built around athletes', body: 'From the gym to the track, the court and beyond, Transform is for people who train with intent. Different sports. Different goals. A shared commitment to the work.', img: '/assets/ath-track.webp', alt: 'Transform athlete on the track', caption: 'Transform Athletes' },
  { kick: 'Ahmedabad · 2024', title: 'Two athletes. One can.', body: "Founded in 2024 by two athletes who couldn't find an energy drink that respected the work. Transform is a partnership firm based in Ahmedabad, Gujarat. For the work. With intention.", img: '/assets/can-gym.webp', alt: 'Transform can on a gym floor', flip: true, cta: ['Shop packs', '/product'] },
];

export default function About() {
  return (
    <main className="about-v2">
      <header className="ab-hero">
        <div className="wrap">
          <span className="kick">{"Why Transform"}</span>
          <h1>{"For the work behind every breakthrough"}</h1>
          <p className="lead">{"Every personal best starts before anyone is watching: the early session, the extra rep, the decision to show up again. We made Transform for those moments."}</p>
          <p className="scroll-hint" aria-hidden="true">{"Scroll to read →"}</p>
        </div>
      </header>
      <AboutChapters chapters={CHAPTERS} />
      <section className="ab-end">
        <div className="wrap">
          <div>
            <h2>{"Questions, wholesale or partnerships?"}</h2>
            <p>{"Write to us at "}<a href="mailto:info@drinktransform.com">{"info@drinktransform.com"}</a>{" or use the contact page."}</p>
          </div>
          <div className="ctas"><a className="btn lg" href="/product">{"Shop packs"}</a><a className="btn lg ghost" href="/contact">{"Contact us"}</a></div>
        </div>
      </section>
    </main>
  );
}
