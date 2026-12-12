'use client';

import { useState } from 'react';

/** Roster grid with a sport filter. The first card is featured (wider) when no filter is active. */
export default function AthleteGrid({ items, sports }) {
  const [sport, setSport] = useState('All');
  const list = sport === 'All' ? items : items.filter((a) => a.sport === sport);
  return (
    <section className="ath-roster">
      <div className="wrap">
        <div className="filters" role="tablist" aria-label="Filter by sport">
          {['All', ...sports].map((s) => (
            <button type="button" role="tab" key={s} aria-selected={sport === s} className={sport === s ? 'on' : ''} onClick={() => setSport(s)}>{s}</button>
          ))}
        </div>
        <div className={`grid2 ${sport === 'All' ? 'featured' : ''}`}>
          {list.map((a, i) => (
            <article className="acard" key={a.slug} style={{ '--i': i }}>
              <div className="ph"><img src={a.img} alt={`${a.name}, ${a.sport}`} loading={i < 3 ? 'eager' : 'lazy'} style={a.pos ? { objectPosition: a.pos } : undefined} /></div>
              <div className="body">
                <div className="row"><span className="sport">{a.sport}</span><span className="num">{String(items.indexOf(a) + 1).padStart(2, '0')}</span></div>
                <h3>{a.name}</h3>
                <p className="ev">{a.event}{" · "}{a.city}</p>
                <p className="bio">{a.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
