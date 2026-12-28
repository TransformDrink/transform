'use client';
import { useEffect, useRef, useState } from 'react';
import { FEEDBACK } from '@/lib/feedback';

/** "In their words": customer feedback clips in a horizontal row. Clips play muted while in view; tap a card for sound. */
export default function Testimonials() {
  const rowRef = useRef(null);
  const [loud, setLoud] = useState(null);

  useEffect(() => {
    const row = rowRef.current; if (!row) return;
    const vids = [...row.querySelectorAll('video')];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target;
        if (e.intersectionRatio >= 0.5) { if (v.preload !== 'auto') v.preload = 'auto'; v.play().catch(() => {}); }
        else { v.pause(); if (!v.muted) { v.muted = true; setLoud(null); } }
      });
    }, { threshold: [0, .5] });
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, []);

  const toggle = (slug, el) => {
    const row = rowRef.current; if (!row) return;
    row.querySelectorAll('video').forEach((v) => { if (v !== el) v.muted = true; });
    const next = loud === slug ? null : slug;
    el.muted = next === null;
    if (next) { el.currentTime = 0; el.play().catch(() => {}); }
    setLoud(next);
  };

  const scrollBy = (dir) => {
    const row = rowRef.current; if (!row) return;
    const card = row.querySelector('.vo');
    row.scrollBy({ left: dir * ((card?.getBoundingClientRect().width || 300) + 14) * 2, behavior: 'smooth' });
  };

  return (
    <section id="voices" aria-labelledby="voices-h">
      <div className="wrap">
        <div className="head">
          <span className="k">{"Feedback"}</span>
          <h2 id="voices-h" className="rv">{"In their words"}</h2>
          <p>{"People who train with Transform, in their own words."}</p>
        </div>
        <div className="vo-nav" aria-hidden="true">
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
        <ul className="vo-grid" ref={rowRef}>
          {FEEDBACK.map((t) => (
            <li key={t.slug} className={`vo${loud === t.slug ? ' loud' : ''}`}>
              <div className="ph">
                <video src={t.video} poster={t.img} muted loop playsInline preload="none" aria-label={t.line || 'Customer feedback'} />
                <button type="button" className="snd" onClick={(e) => toggle(t.slug, e.currentTarget.previousSibling)} aria-pressed={loud === t.slug} aria-label={loud === t.slug ? 'Mute' : 'Play with sound'}>
                  {loud === t.slug
                    ? <svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 9l4 6M20 9l-4 6" /></svg>
                    : <svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" /></svg>}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
