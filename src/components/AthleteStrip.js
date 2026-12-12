'use client';

import { useState } from 'react';

/** Accordion strip: five portraits in a row; the active one opens wide, the rest sit in black & white. */
export default function AthleteStrip({ items }) {
  const [on, setOn] = useState(0);
  return (
    <div className="roster2" role="list">
      {items.map((a, i) => (
        <a
          key={i}
          role="listitem"
          href="#athletes"
          className={`ath2 ${on === i ? 'on' : ''}`}
          onMouseEnter={() => setOn(i)}
          onFocus={() => setOn(i)}
          onClick={(e) => { e.preventDefault(); setOn(i); }}
          aria-expanded={on === i}
        >
          <img src={a.img} alt="" loading="lazy" style={a.pos ? { objectPosition: a.pos } : undefined} />
          <span className="num">{String(i + 1).padStart(2, '0')}</span>
          <span className="sport">{a.sport}</span>
          <span className="t">
            <b>{a.name}</b>
            <i>{a.d}</i>
          </span>
        </a>
      ))}
    </div>
  );
}
