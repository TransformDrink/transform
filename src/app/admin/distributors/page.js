import { createAdminClient } from '@/lib/supabase/admin';
import { date } from '@/lib/format';
import { setEnquiryStatus } from '../actions';
import { Avatar, Empty, Head, tally } from '../ui';

const STATES = ['new', 'contacted', 'qualified', 'closed'];

export default async function Distributors({ searchParams }) {
  const { status = 'all' } = await searchParams;
  const db = createAdminClient();
  const [{ data: rows, error }, { data: statuses }] = await Promise.all([
    (() => {
      let q = db.from('distributor_enquiries').select('*').order('created_at', { ascending: false });
      if (status !== 'all') q = q.eq('status', status);
      return q;
    })(),
    db.from('distributor_enquiries').select('status'),
  ]);
  const counts = tally(statuses || [], 'status', STATES);

  return (
    <>
      <Head title="Distributors">Trade enquiries from the Distributor Connect page. Reply from your mail client, then update the status.</Head>
      <article className="card">
        <div className="card-head">
          <h2>{status === 'all' ? 'All enquiries' : status}</h2>
          <nav className="filters" aria-label="Filter by status">
            <a href="?status=all" className={status === 'all' ? 'on' : ''}>All <i>{(statuses || []).length}</i></a>
            {STATES.map((s) => <a key={s} href={`?status=${s}`} className={status === s ? 'on' : ''}>{s} <i>{counts[s]}</i></a>)}
          </nav>
        </div>
        {error ? (
          <Empty title="Table not set up yet">Run supabase/distributors.sql in the Supabase SQL editor, then reload.</Empty>
        ) : !rows?.length ? (
          <Empty title={status === 'all' ? 'No enquiries yet' : `No ${status} enquiries`}>
            {status === 'all' ? 'Submissions from /distributors land here.' : 'Try another filter.'}
          </Empty>
        ) : rows.map((m) => (
          <div key={m.id} className={`msg ${m.status}`}>
            <div className="msg-head">
              <Avatar name={m.company} email={m.email} />
              <b>{m.company}</b>
              <span className="muted">· {m.contact_name}</span>
              <a href={`mailto:${m.email}`}>{m.email}</a>
              <span className="muted">· {m.phone}</span>
              <span className="muted">· {date(m.created_at)}</span>
              <span className={`pill-tag ${m.status}`}>{m.status}</span>
            </div>
            <div className="msg-sub">{m.business_type} · {m.city}{m.state ? `, ${m.state}` : ''}{m.volume ? ` · ${m.volume}` : ''}</div>
            <dl className="enq">
              {m.coverage && <><dt>Coverage</dt><dd>{m.coverage}</dd></>}
              {m.brands && <><dt>Brands</dt><dd>{m.brands}</dd></>}
              {m.gstin && <><dt>GSTIN</dt><dd>{m.gstin}</dd></>}
              <dt>Ref</dt><dd>{m.id.slice(0, 8).toUpperCase()}</dd>
            </dl>
            {m.message && <p>{m.message}</p>}
            <div className="actions">
              <a className="btn sm" href={`mailto:${m.email}?subject=Re: Transform distributor enquiry ${m.id.slice(0, 8).toUpperCase()}`}>Reply by email</a>
              {STATES.filter((s) => s !== m.status).map((s) => (
                <form key={s} action={setEnquiryStatus.bind(null, m.id, s)}><button className="btn sm ghost-dark">Mark {s}</button></form>
              ))}
            </div>
          </div>
        ))}
      </article>
    </>
  );
}
