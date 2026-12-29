import { Fragment } from 'react';
import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';
import { date } from '@/lib/format';
import { setUserRole, saveUserProfile } from '../actions';
import { Who, Empty, Head } from '../ui';

export default async function Users({ searchParams }) {
  const { edit, error } = await searchParams;
  const db = createAdminClient();
  const { data: rows } = await db.from('profiles').select('*').order('created_at', { ascending: false });
  const admins = (rows || []).filter((u) => u.role === 'admin').length;

  return (
    <>
      <Head kick="People" title="Customers">{rows?.length || 0} accounts · {admins} admin{admins === 1 ? '' : 's'}. Admins can open this HQ; everyone else sees only their own dashboard. Edit a customer to fix their name, phone or delivery address.</Head>
      <article className="card">
        {!rows?.length ? <Empty title="No customers yet">Accounts appear here when someone signs up.</Empty> : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Customer</th><th>Phone</th><th>Address</th><th>Joined</th><th>Role</th><th className="act">Manage</th></tr></thead>
              <tbody>
                {rows.map((u) => (
                  <Fragment key={u.id}>
                    <tr className={edit === u.id ? 'editing' : ''}>
                      <td><Who name={u.full_name} email={u.email} role={u.role} sub={u.email} /></td>
                      <td className="muted">{u.phone || '—'}</td>
                      <td className="muted">{u.address_line ? <span className="addr">{u.address_line}, {u.city} {u.pincode}</span> : (u.city || '—')}</td>
                      <td className="muted">{date(u.created_at)}</td>
                      <td><span className={`pill-tag ${u.role}`}>{u.role}</span></td>
                      <td className="act">
                        <div className="inline">
                          {edit === u.id
                            ? <Link href="/admin/users" className="btn sm ghost-dark">Close</Link>
                            : <Link href={`/admin/users?edit=${u.id}`} className="btn sm ghost-dark">Edit</Link>}
                          {u.role === 'admin'
                            ? <form action={setUserRole.bind(null, u.id, 'user')}><button className="btn sm ghost-dark">Remove admin</button></form>
                            : <form action={setUserRole.bind(null, u.id, 'admin')}><button className="btn sm ghost-dark">Make admin</button></form>}
                        </div>
                      </td>
                    </tr>
                    {edit === u.id && (
                      <tr className="editrow">
                        <td colSpan={6}>
                          <form action={saveUserProfile} className="frm">
                            <input type="hidden" name="id" value={u.id} />
                            <label className="wide">Full name<input name="full_name" defaultValue={u.full_name || ''} placeholder="Customer name" /></label>
                            <label>Mobile<input name="phone" defaultValue={u.phone || ''} inputMode="tel" placeholder="10-digit mobile" maxLength={14} /></label>
                            <label className="wide">Address<input name="address_line" defaultValue={u.address_line || ''} placeholder="House / flat, street, area" /></label>
                            <label>City<input name="city" defaultValue={u.city || ''} /></label>
                            <label>PIN code<input name="pincode" defaultValue={u.pincode || ''} inputMode="numeric" maxLength={6} /></label>
                            <label className="static">Email<span>{u.email}</span></label>
                            <button className="btn">Save changes</button>
                            {error && <p className="err">{error}</p>}
                          </form>
                        </td>
                      </tr>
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
