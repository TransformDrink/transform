import { createAdminClient } from '@/lib/supabase/admin';
import { date } from '@/lib/format';
import { setMessageStatus } from '../actions';

export default async function Messages({ searchParams }) {
  const { status = 'all' } = await searchParams;
  const db = createAdminClient();
  let q = db.from('contact_messages').select('*').order('created_at', { ascending: false });
  if (status !== 'all') q = q.eq('status', status);
  const { data: rows } = await q;

  return (
    <article className="card">
      <div className="card-head">
        <h2>Contact messages</h2>
        <nav className="filters">
          {['all', 'new', 'read', 'replied', 'archived'].map((s) => <a key={s} href={`?status=${s}`} className={status === s ? 'on' : ''}>{s}</a>)}
        </nav>
      </div>
      {!rows?.length ? <p className="muted">Nothing here.</p> : rows.map((m) => (
        <div key={m.id} className={`msg ${m.status}`}>
          <div className="msg-head">
            <b>{m.name}</b> · <a href={`mailto:${m.email}`}>{m.email}</a>{m.phone && <> · {m.phone}</>}
            <span className="muted"> · {date(m.created_at)}</span>
            <span className={`pill-tag ${m.status}`}>{m.status}</span>
          </div>
          {m.subject && <div className="msg-sub">{m.subject}</div>}
          <p>{m.message}</p>
          <div className="actions">
            <a className="btn sm" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject || 'Your message to Transform')}`}>Reply by email</a>
            {m.status !== 'read' && <form action={setMessageStatus.bind(null, m.id, 'read')}><button className="btn sm ghost-dark">Mark read</button></form>}
            {m.status !== 'replied' && <form action={setMessageStatus.bind(null, m.id, 'replied')}><button className="btn sm ghost-dark">Mark replied</button></form>}
            {m.status !== 'archived' && <form action={setMessageStatus.bind(null, m.id, 'archived')}><button className="btn sm ghost-dark">Archive</button></form>}
          </div>
        </div>
      ))}
    </article>
  );
}
