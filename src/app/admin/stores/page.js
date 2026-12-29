import { Fragment } from 'react';
import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';
import { saveStore, setStoreActive, deleteStore } from '../actions';
import { Empty, Head } from '../ui';
import { STORE_TYPES, mapsUrl } from '@/lib/stores';

function StoreForm({ s, error }) {
  return (
    <form action={saveStore} className="frm">
      {s && <input type="hidden" name="id" value={s.id} />}
      <label className="wide">Store name<input name="name" defaultValue={s?.name || ''} required placeholder="Nutrition Point" /></label>
      <label className="wide">Type
        <select name="type" defaultValue={s?.type && STORE_TYPES.includes(s.type) ? s.type : 'Nutrition store'}>
          {STORE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>
      <label className="wide">Hours<input name="hours" defaultValue={s?.hours || ''} placeholder="Mon–Sat 10:00–21:00" /></label>
      <label className="wide" style={{ gridColumn: 'span 3' }}>Address<input name="address" defaultValue={s?.address || ''} required placeholder="Shop no., building, road" /></label>
      <label>Area<input name="area" defaultValue={s?.area || ''} placeholder="Thaltej" /></label>
      <label>City<input name="city" defaultValue={s?.city || ''} required placeholder="Ahmedabad" /></label>
      <label>State<input name="state" defaultValue={s?.state || ''} required placeholder="Gujarat" /></label>
      <label>PIN code<input name="pincode" defaultValue={s?.pincode || ''} inputMode="numeric" maxLength={6} placeholder="380059" /></label>
      <label>Phone<input name="phone" defaultValue={s?.phone || ''} inputMode="tel" placeholder="optional" /></label>
      <label className="wide" style={{ gridColumn: 'span 3' }}>Google Maps link<input name="maps_link" placeholder="Paste the share link; the pin location is read from it" /></label>
      <label>Latitude<input name="lat" type="number" step="any" defaultValue={s?.lat ?? ''} placeholder="23.0511" /></label>
      <label>Longitude<input name="lng" type="number" step="any" defaultValue={s?.lng ?? ''} placeholder="72.5133" /></label>
      <label>Sort<input name="sort" type="number" defaultValue={s?.sort ?? 0} /></label>
      <label className="chk"><input name="active" type="checkbox" defaultChecked={s ? s.active : true} /> Shown on the site</label>
      <button className="btn sm" type="submit">{s ? 'Save changes' : 'Add store'}</button>
      {error && <p className="err" role="alert">{error}</p>}
    </form>
  );
}

export default async function Stores({ searchParams }) {
  const { edit, add, error } = await searchParams;
  const db = createAdminClient();
  const { data: rows, error: qErr } = await db.from('stores').select('*').order('sort').order('name');
  const notReady = qErr?.code === '42P01' || qErr?.code === 'PGRST205' || /stores/.test(qErr?.message || '');
  const cities = [...new Set((rows || []).map((r) => r.city))];

  return (
    <>
      <Head title="Stores" aside={!add && <Link className="btn sm" href="/admin/stores?add=1">Add store</Link>}>
        The store locator on the site. Paste a Google Maps share link and the pin is placed for you; hidden stores stay here but are not shown to customers.
      </Head>
      {notReady && (
        <article className="card">
          <h2>One-time setup needed</h2>
          <p className="muted">Run <code>supabase/stores.sql</code> in the Supabase SQL editor. Until then the site shows its built-in list.</p>
        </article>
      )}
      {add && (
        <article className="card">
          <div className="card-head"><h2>New store</h2><Link href="/admin/stores" className="muted">Close</Link></div>
          <StoreForm error={error} />
        </article>
      )}
      <article className="card">
        <div className="card-head"><h2>All stores</h2><span className="muted">{(rows || []).length} stores · {cities.length} cities</span></div>
        {!rows?.length ? (
          <Empty title="No stores yet">Add the first stockist with the button above.</Empty>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Store</th><th>Address</th><th>City</th><th>Hours</th><th>Status</th><th className="act">Manage</th></tr></thead>
              <tbody>
                {rows.map((s) => (
                  <Fragment key={s.id}>
                    <tr className={edit === s.id ? 'editing' : ''}>
                      <td><b>{s.name}</b><div className="meta">{s.type}</div></td>
                      <td><div className="ship">{s.address}{s.area ? `, ${s.area}` : ''}{s.pincode ? ` · ${s.pincode}` : ''}</div>{s.phone && <div className="meta">{s.phone}</div>}</td>
                      <td>{s.city}<div className="meta">{s.state}</div></td>
                      <td className="muted">{s.hours || '—'}</td>
                      <td><span className={`pill-tag ${s.active ? 'active' : ''}`}>{s.active ? 'shown' : 'hidden'}</span></td>
                      <td className="act">
                        <div className="inline">
                          <Link className="btn sm ghost-dark" href={edit === s.id ? '/admin/stores' : `/admin/stores?edit=${s.id}`}>{edit === s.id ? 'Close' : 'Edit'}</Link>
                          <a className="btn sm ghost-dark" href={mapsUrl(s)} target="_blank" rel="noopener">Map</a>
                          <form action={setStoreActive.bind(null, s.id, !s.active)}><button className="btn sm ghost-dark" type="submit">{s.active ? 'Hide' : 'Show'}</button></form>
                          <form action={deleteStore.bind(null, s.id)}><button className="btn sm ghost-dark danger" type="submit">Delete</button></form>
                        </div>
                      </td>
                    </tr>
                    {edit === s.id && (
                      <tr className="editrow"><td colSpan={6}><StoreForm s={s} error={error} /></td></tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </>
  );
}
