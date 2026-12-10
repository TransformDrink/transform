'use client';

import { useState } from 'react';

/** Product gallery: one large shot, a strip of thumbnails to switch, keyboard friendly. */
export default function Gallery({ shots }) {
  const [i, setI] = useState(0);
  const cur = shots[i];
  return (
    <div className="gallery">
      <figure className="shot" data-tone={cur.tone}>
        <img key={cur.src} src={cur.src} alt={cur.alt} width="832" height="1248" fetchPriority={i === 0 ? 'high' : 'auto'} />
        <figcaption><span>{cur.label}</span><span>{String(i + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}</span></figcaption>
        <button type="button" className="nav prev" aria-label="Previous photo" onClick={() => setI((i - 1 + shots.length) % shots.length)}>←</button>
        <button type="button" className="nav next" aria-label="Next photo" onClick={() => setI((i + 1) % shots.length)}>→</button>
      </figure>
      <div className="thumbs" role="tablist" aria-label="Product photos">
        {shots.map((s, k) => (
          <button type="button" role="tab" aria-selected={k === i} key={s.src} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
            <img src={s.src} alt="" loading="lazy" width="120" height="180" />
          </button>
        ))}
      </div>
    </div>
  );
}
