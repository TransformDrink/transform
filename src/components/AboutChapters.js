'use client';

import { useEffect, useRef } from 'react';

/**
 * Horizontal chapters: the section is pinned while the page scrolls, and the track slides sideways.
 * Progress is eased with a small lerp so trackpad and wheel both feel smooth. On phones (≤900px)
 * and with reduced motion the panes simply stack vertically (handled in CSS; the JS no-ops).
 */
export default function AboutChapters({ chapters }) {
  const wrap = useRef(null), track = useRef(null), bar = useRef(null), idx = useRef(null);
  useEffect(() => {
    const w = wrap.current, t = track.current;
    if (!w || !t) return;
    const mq = matchMedia('(max-width:900px), (prefers-reduced-motion: reduce)');
    let raf = 0, cur = 0, target = 0, active = -1;
    const n = chapters.length;
    const panes = [...t.children];
    const update = () => {
      if (mq.matches) { t.style.transform = ''; panes.forEach((p) => p.classList.add('on')); return; }
      const r = w.getBoundingClientRect();
      const total = w.offsetHeight - innerHeight;
      target = Math.max(0, Math.min(1, -r.top / total));
      cur += (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      const x = -cur * (n - 1) * innerWidth;
      t.style.transform = `translate3d(${x}px,0,0)`;
      const a = Math.round(cur * (n - 1));
      if (a !== active) {
        active = a;
        panes.forEach((p, i) => p.classList.toggle('on', i === a));
        w.querySelectorAll('.toc li').forEach((li, i) => li.classList.toggle('on', i === a));
        if (idx.current) idx.current.textContent = `${String(a + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      }
      if (bar.current) bar.current.style.transform = `scaleX(${(1 / n) + cur * (1 - 1 / n)})`;
      if (cur !== target) raf = requestAnimationFrame(update);
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    mq.addEventListener?.('change', onScroll);
    onScroll();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [chapters.length]);

  return (
    <div className="hz-wrap" ref={wrap} style={{ '--n': chapters.length }}>
      <div className="hz">
        <div className="hz-ui" aria-hidden="true">
          <span className="bar"><i ref={bar} /></span>
          <ol className="toc">
            {chapters.map((c, i) => <li key={i}><span>{String(i + 1).padStart(2, '0')}</span>{c.kick}</li>)}
          </ol>
          <span className="idx" ref={idx}>{`01 / ${String(chapters.length).padStart(2, '0')}`}</span>
        </div>
        <div className="trk" ref={track}>
          {chapters.map((c, i) => (
            <section className={`pane ${c.tone || ''} ${c.flip ? 'flip' : ''}`} key={i} aria-label={c.title}>
              <span className="ghost" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <div className="copy">
                <span className="n">{c.kick}</span>
                <h2>{c.title}</h2>
                <p>{c.body}</p>
                {c.facts && (
                  <ul className="facts">
                    {c.facts.map(([v, l]) => <li key={l}><b>{v}</b><span>{l}</span></li>)}
                  </ul>
                )}
                {c.cta && <a className="btn lg" href={c.cta[1]}>{c.cta[0]}</a>}
              </div>
              <figure className="ph">
                <img src={c.img} alt={c.alt || ''} loading={i === 0 ? 'eager' : 'lazy'} />
                {c.caption && <figcaption>{c.caption}</figcaption>}
              </figure>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
