import { ATHLETES, SPORTS } from '@/lib/athletes';
import AthleteGrid from '@/components/AthleteGrid';

export const metadata = { title: 'Transform Athletes | Transform Performance Energy', description: 'Rising athletes from different sports, training with Transform through their season.' };

export default function AthletesPage() {
  return (
    <main className="ath-page">
      <header className="ath-hero">
        <div className="wrap">
          <span className="kick">{"Transform Athletes"}</span>
          <h1>{"Different sports, one commitment"}</h1>
          <p className="lead">{"Rising athletes from different sports, training with Transform through their season. Their work is personal. The performance is shared."}</p>
          <div className="meta"><span><b>{ATHLETES.length}</b>{" athletes"}</span><span><b>{SPORTS.length}</b>{" sports"}</span><span><b>{"1"}</b>{" commitment"}</span></div>
        </div>
      </header>
      <AthleteGrid items={ATHLETES} sports={SPORTS} />
      <section className="ath-join">
        <div className="wrap">
          <div>
            <span className="kick">{"Join the roster"}</span>
            <h2>{"Train seriously? We're building the roster season by season."}</h2>
            <p>{"Tell us your sport, your level and what you're training for. We back athletes who put in the work before anyone is watching."}</p>
          </div>
          <a className="btn lg" href="/contact">{"Apply to the program"}</a>
        </div>
      </section>
    </main>
  );
}
