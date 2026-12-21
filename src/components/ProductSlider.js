'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SLIDES, FACTS } from '@/lib/productSlides';

/** Product page gallery: square stage with arrows, counter and swipe; thumbnail strip underneath. */
export default function ProductSlider({ slides = SLIDES }) {
  const [i, setI] = useState(0);
  const n = slides.length;
  const cur = slides[i];
  const go = useCallback((k) => setI(((k % n) + n) % n), [n]);
  const touch = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [i, go]);

  const onTouchStart = (e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x, dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(i + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="pslider">
      <div className="ps-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} aria-live="polite">
        {cur.kind === 'facts' ? (
          <div className="ps-facts" role="img" aria-label="Nutrition facts per 330 ml can">
            <b className="t">{"Nutrition facts"}</b>
            <small>{"Per 330 ml can · Citrus Blue"}</small>
            <dl>
              {FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <small className="foot">{"Every quantity stated. Full panel as printed on the label."}</small>
          </div>
        ) : (
          <>
            <img key={cur.src} src={cur.src} alt={cur.alt} fetchPriority={i === 0 ? 'high' : 'auto'} draggable="false" />
            {cur.title && <div className={`ps-over ${cur.pos || 'top'}`}><b>{cur.title}</b>{cur.sub && <small>{cur.sub}</small>}</div>}
          </>
        )}
        <span className="ps-count">{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
        <button type="button" className="ps-nav prev" aria-label="Previous" onClick={() => go(i - 1)}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
        <button type="button" className="ps-nav next" aria-label="Next" onClick={() => go(i + 1)}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
      </div>
      <div className="ps-thumbs" role="tablist" aria-label="Product images">
        {slides.map((s, k) => (
          <button type="button" role="tab" aria-selected={k === i} aria-label={s.label} key={s.src || s.label} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
            {s.kind === 'facts' ? <span className="ps-tf" aria-hidden="true">{"NF"}</span> : <img src={s.thumb || s.src} alt="" loading="lazy" draggable="false" />}
          </button>
        ))}
      </div>
      <p className="ps-cap">{cur.label}</p>
    </div>
  );
}
