'use client';
import { useRef } from 'react';

/**
 * Wraps the buy stage. On desktop it renders as nothing (display: contents) so the stage keeps its grid
 * slot and the extra slides stay hidden. On phones it becomes a swipeable row: the stage first, then the
 * gallery photos, with previous/next buttons.
 */
export default function StageCarousel({ children }) {
  const track = useRef(null);
  const go = (dir) => {
    const t = track.current; if (!t) return;
    t.scrollBy({ left: dir * t.clientWidth, behavior: 'smooth' });
  };
  return (
    <div className="scar">
      <div className="scar-track" ref={track}>{children}</div>
      <button type="button" className="scar-btn prev" onClick={() => go(-1)} aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
      <button type="button" className="scar-btn next" onClick={() => go(1)} aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
    </div>
  );
}
