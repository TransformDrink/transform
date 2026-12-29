'use client';

import { useMemo, useState } from 'react';
import { distanceKm, mapsUrl, embedUrl } from '@/lib/stores';

const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();

export default function StoreLocator({ stores: STORES = [] }) {
  const CITIES = useMemo(() => [...new Set(STORES.map((s) => s.city))], [STORES]);
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [here, setHere] = useState(null);
  const [geo, setGeo] = useState('idle'); // idle | asking | denied
  const [sel, setSel] = useState(STORES[0]?.id);

  const list = useMemo(() => {
    const nq = norm(q);
    let rows = STORES.filter((s) => (!city || s.city === city) && (!nq || norm(`${s.name} ${s.area} ${s.city} ${s.state} ${s.pincode} ${s.address} ${s.type}`).includes(nq)));
    if (here) rows = rows.map((s) => ({ ...s, km: distanceKm(here, s) })).sort((a, b) => a.km - b.km);
    return rows;
  }, [q, city, here, STORES]);

  const selected = list.find((s) => s.id === sel) || list[0];

  function locate() {
    if (!navigator.geolocation) return setGeo('denied');
    setGeo('asking');
    navigator.geolocation.getCurrentPosition(
      (p) => { setHere({ lat: p.coords.latitude, lng: p.coords.longitude }); setCity(''); setGeo('idle'); },
      () => setGeo('denied'),
      { timeout: 8000, maximumAge: 60000 },
    );
  }

  return (
    <div className="loc">
      <div className="loc-side">
        <div className="loc-search">
          <label className="vh" htmlFor="loc-q">Search stores</label>
          <input id="loc-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="City, area or pincode" autoComplete="off" />
          <button type="button" className={`btn ghost near ${here ? 'on' : ''}`} onClick={locate} disabled={geo === 'asking'}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><circle cx="12" cy="12" r="8" /></svg>
            {geo === 'asking' ? 'Locating…' : here ? 'Near me' : 'Use my location'}
          </button>
        </div>
        {geo === 'denied' && <p className="note err small">Location is off. Search by city or pincode instead.</p>}
        <div className="loc-cities" role="group" aria-label="Filter by city">
          <button type="button" className={!city ? 'on' : ''} onClick={() => setCity('')}>All</button>
          {CITIES.map((c) => <button key={c} type="button" className={city === c ? 'on' : ''} onClick={() => setCity(c)}>{c}</button>)}
        </div>
        <p className="loc-count muted small" aria-live="polite">{list.length} {list.length === 1 ? 'location' : 'locations'}{here ? ', nearest first' : ''}</p>
        <ul className="loc-list">
          {list.map((s) => (
            <li key={s.id} className={`loc-card ${selected?.id === s.id ? 'on' : ''}`}>
              <button type="button" className="pick" onClick={() => setSel(s.id)} aria-pressed={selected?.id === s.id}>
                <span className="t">{s.type}</span>
                <b>{s.name}</b>
                <span className="addr">{s.address}, {s.city} {s.pincode}</span>
                <span className="meta">{s.hours}{s.km != null && <i>{s.km < 1 ? `${Math.round(s.km * 1000)} m` : `${s.km.toFixed(1)} km`}</i>}</span>
              </button>
              <div className="acts">
                <a className="btn sm" href={mapsUrl(s)} target="_blank" rel="noopener">Directions</a>
                {s.phone && <a className="btn sm ghost" href={`tel:${s.phone.replace(/\s/g, '')}`}>Call</a>}
              </div>
            </li>
          ))}
          {!list.length && (
            <li className="loc-empty">
              <b>No stockist here yet</b>
              <p>We ship across India. <a href="/product">Order online</a>, or ask your local store to <a href="/distributors">stock Transform</a>.</p>
            </li>
          )}
        </ul>
      </div>
      <div className="loc-map">
        {selected ? (
          <iframe key={selected.id} title={`Map: ${selected.name}`} src={embedUrl(selected)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        ) : (
          <div className="loc-map-empty">Search a city to see it on the map.</div>
        )}
        {selected && (
          <div className="loc-sel">
            <b>{selected.name}</b>
            <span>{selected.address}, {selected.area}, {selected.city} {selected.pincode}</span>
            <a className="btn sm" href={mapsUrl(selected)} target="_blank" rel="noopener">Open in Google Maps</a>
          </div>
        )}
      </div>
    </div>
  );
}
