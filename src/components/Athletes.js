import AthleteStrip from './AthleteStrip';

const ATHLETES = [
  { img: '/assets/lifestyle.webp', sport: 'Track', name: 'Athlete name', d: '1500 m · Ahmedabad' },
  { img: '/assets/ath-strength.webp', sport: 'Strength', name: 'Athlete name', d: 'Powerlifting · Ahmedabad' },
  { img: '/assets/ath-track.webp', sport: 'Track', name: 'Athlete name', d: '400 m · Ahmedabad' },
  { img: '/assets/ath-combat.webp', sport: 'MMA', name: 'Athlete name', d: 'Featherweight · Ahmedabad' },
  { img: '/assets/ath-court.webp', sport: 'Basketball', name: 'Athlete name', d: 'Point guard · Ahmedabad' },
];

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
        <AthleteStrip items={ATHLETES} />
        <div className="foot">
          <p>{"Rising athletes from different sports, training with Transform through their season. Their work is personal. The performance is shared."}</p>
          <a href="/contact">{"Apply to the program →"}</a>
        </div>
      </div>
    </section>
  );
}
