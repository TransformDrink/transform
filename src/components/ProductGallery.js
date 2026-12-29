'use client';

import { useCallback, useEffect, useState } from 'react';
import { SLIDES, FACTS } from '@/lib/productSlides';

const Zoom = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.3-4.3M11 8.5v5M8.5 11h5" /></svg>
);

function Facts() {
  return (
    <div className="pg-facts" role="img" aria-label="Nutrition facts per 330 ml can">
      <b className="t">{"Nutrition facts"}</b>
      <small>{"Per 330 ml can · Citrus Blue"}</small>
      <dl>
        {FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <small className="foot">{"Every quantity stated. Full panel as printed on the label."}</small>
    </div>
  );
}

/**
 * Product page gallery: a mosaic on desktop (tall hero tile left, the rest tiled beside and
 * below it, each with a zoom button that opens a lightbox); a swipe strip on phones.
 */
export default function ProductGallery({ slides = SLIDES }) {
  const [open, setOpen] = useState(-1);
  const images = slides.map((s, k) => ({ ...s, k })).filter((s) => s.kind === 'img');
  const pos = images.findIndex((s) => s.k === open);
  const cur = pos >= 0 ? images[pos] : null;
  const step = useCallback((d) => setOpen((o) => {
    const p = images.findIndex((s) => s.k === o);
    if (p < 0) return o;
    return images[(p + d + images.length) % images.length].k;
  }), [images]);

  useEffect(() => {
    if (open < 0) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, step]);

  return (
    <div className="pgal" aria-label="Product images">
      {slides.map((s, k) => (
        <figure key={s.src || s.label} className={`pg-tile${k === 0 ? ' hero' : ''}${s.kind === 'facts' ? ' nf' : ''}`}>
          {s.kind === 'facts' ? <Facts /> : (
            <>
              <img src={s.src} alt={s.alt} fetchPriority={k === 0 ? 'high' : 'auto'} loading={k === 0 ? 'eager' : 'lazy'} draggable="false" onClick={() => setOpen(k)} />
              <button type="button" className="pg-zoom" aria-label={`Zoom: ${s.label}`} onClick={() => setOpen(k)}><Zoom /></button>
            </>
          )}
          <figcaption>{s.label}</figcaption>
        </figure>
      ))}

      {cur && (
        <div className="pg-light" role="dialog" aria-modal="true" aria-label={cur.label} onClick={() => setOpen(-1)}>
          <img src={cur.src} alt={cur.alt} onClick={(e) => e.stopPropagation()} />
          <p className="pg-lcap">{cur.label} · {pos + 1} / {images.length}</p>
          <button type="button" className="pg-lbtn close" aria-label="Close" onClick={() => setOpen(-1)}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          <button type="button" className="pg-lbtn prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); step(-1); }}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <button type="button" className="pg-lbtn next" aria-label="Next" onClick={(e) => { e.stopPropagation(); step(1); }}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
      )}
    </div>
  );
}
