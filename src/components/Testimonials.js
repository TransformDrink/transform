'use client';
import { useEffect, useRef, useState } from 'react';
import { FEEDBACK } from '@/lib/feedback';

/**
 * "In their words": customer feedback clips in an edge-to-edge marquee that drifts left on its own
 * (two copies of the row, so the loop is seamless). Clips play muted while in view; tap a card's
 * speaker for sound, which also holds the row still. Hovering pauses it too.
 */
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

  const toggle = (key, el) => {
    const row = rowRef.current; if (!row) return;
    row.querySelectorAll('video').forEach((v) => { if (v !== el) v.muted = true; });
    const next = loud === key ? null : key;
    el.muted = next === null;
    if (next) { el.currentTime = 0; el.play().catch(() => {}); }
    setLoud(next);
  };

  const copies = [0, 1];
  return (
    <section id="voices" aria-labelledby="voices-h">
      <div className="wrap">
        <div className="head">
          <span className="k">{"Feedback"}</span>
          <h2 id="voices-h" className="rv">{"In their words"}</h2>
          <p>{"People who train with Transform, in their own words."}</p>
        </div>
      </div>
      <div className={`vo-marquee${loud ? ' hold' : ''}`}>
        <ul className="vo-grid" ref={rowRef} style={{ '--vo-dur': `${FEEDBACK.length * 8}s` }}>
          {copies.map((c) => FEEDBACK.map((t) => {
            const key = `${t.slug}-${c}`;
            return (
              <li key={key} className={`vo${loud === key ? ' loud' : ''}`} aria-hidden={c === 1 ? 'true' : undefined}>
                <div className="ph">
                  <video src={t.video} poster={t.img} muted loop playsInline preload="none" aria-label={t.line || 'Customer feedback'} />
                  <button type="button" className="snd" tabIndex={c === 1 ? -1 : undefined} onClick={(e) => toggle(key, e.currentTarget.previousSibling)} aria-pressed={loud === key} aria-label={loud === key ? 'Mute' : 'Play with sound'}>
                    {loud === key
                      ? <svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 9l4 6M20 9l-4 6" /></svg>
                      : <svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" /></svg>}
                  </button>
                </div>
              </li>
            );
          }))}
        </ul>
      </div>
    </section>
  );
}
