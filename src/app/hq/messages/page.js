import { createAdminClient } from '@/lib/supabase/admin';
import { date } from '@/lib/format';
import { setMessageStatus } from '../actions';
import { Avatar, Empty, Head, tally } from '../ui';

const STATES = ['new', 'read', 'replied', 'archived'];

export default async function Messages({ searchParams }) {
  const { status = 'all' } = await searchParams;
  const db = createAdminClient();
  const [{ data: rows }, { data: statuses }] = await Promise.all([
    (() => {
      let q = db.from('contact_messages').select('*').order('created_at', { ascending: false });
      if (status !== 'all') q = q.eq('status', status);
      return q;
    })(),
    db.from('contact_messages').select('status'),
  ]);
  const counts = tally(statuses, 'status', STATES);

  return (
    <>
      <Head title="Inbox">Messages from the contact form. Reply from your mail client, then mark them so the team knows.</Head>
      <article className="card">
        <div className="card-head">
          <h2>{status === 'all' ? 'All messages' : status}</h2>
          <nav className="filters" aria-label="Filter by status">
            <a href="?status=all" className={status === 'all' ? 'on' : ''}>All <i>{(statuses || []).length}</i></a>
            {STATES.map((s) => <a key={s} href={`?status=${s}`} className={status === s ? 'on' : ''}>{s} <i>{counts[s]}</i></a>)}
          </nav>
        </div>
        {!rows?.length ? (
          <Empty title={status === 'all' ? 'Inbox is empty' : `No ${status} messages`}>
            {status === 'all' ? 'Submissions from the contact page land here.' : 'Try another filter.'}
          </Empty>
        ) : rows.map((m) => (
          <div key={m.id} className={`msg ${m.status}`}>
            <div className="msg-head">
              <Avatar name={m.name} email={m.email} />
              <b>{m.name}</b>
              <a href={`mailto:${m.email}`}>{m.email}</a>
              {m.phone && <span className="muted">· {m.phone}</span>}
              <span className="muted">· {date(m.created_at)}</span>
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
    </>
  );
}
