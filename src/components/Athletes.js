import AthleteStrip from './AthleteStrip';
import { ATHLETES } from '@/lib/athletes';

export default function Athletes() {
  return (
    <section id="athletes" className="v2">
      <div className="wrap">
        <div className="head">
          <div>
            <span className="k">{"Transform Athletes"}</span>
            <h2 className="rv">{"Different sports, one commitment"}</h2>
          </div>
        </div>
        <AthleteStrip items={ATHLETES.map((a) => ({ img: a.img, sport: a.sport, name: a.name, d: `${a.event} · ${a.city}`, pos: a.pos }))} />
        <div className="foot">
          <p>{"Rising athletes from different sports, training with Transform through their season. Their work is personal. The performance is shared."}</p>
          <div className="links"><a href="/athletes">{"All athletes →"}</a><a href="/contact">{"Apply to the program →"}</a></div>
        </div>
      </div>
    </section>
  );
}
