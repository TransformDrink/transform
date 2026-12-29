/** Small presentational helpers shared by the admin screens. */

export function initials(name, email) {
  const src = (name || '').trim() || (email || '').split('@')[0] || '?';
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  return parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : src.slice(0, 2).toUpperCase();
}

/** Stable 0-5 hue bucket from a name/email so the same person always gets the same colour. */
function hue(name, email) {
  const s = (name || email || '').toLowerCase();
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 6;
}

export function Avatar({ name, email, role }) {
  return <span className={`av av-${hue(name, email)} ${role === 'admin' ? 'admin' : ''}`} aria-hidden="true">{initials(name, email)}</span>;
}

export function Who({ name, email, role, sub }) {
  return (
    <div className="who">
      <Avatar name={name} email={email} role={role} />
      <div>
        <b>{name || email || '—'}</b>
        {(sub ?? (name ? email : null)) && <span className="muted">{sub ?? email}</span>}
      </div>
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="empty">
      <b>{title}</b>
      {children}
    </div>
  );
}

export function Head({ title, kick, children, aside }) {
  return (
    <header className="adm-head">
      <div>
        {kick && <span className="kick">{kick}</span>}
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {aside && <div className="adm-head-aside">{aside}</div>}
    </header>
  );
}

/** Count rows per status, in the given order. */
export function tally(rows, key, order) {
  const counts = Object.fromEntries(order.map((s) => [s, 0]));
  for (const r of rows || []) if (r[key] in counts) counts[r[key]] += 1;
  return counts;
}
