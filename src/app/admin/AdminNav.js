'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const I = {
  overview: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" /><rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" /></svg>,
  orders: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 5h10l-1 8H4L3 5z" /><path d="M6 5V4a2 2 0 0 1 4 0v1" /></svg>,
  users: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="5.5" r="2.5" /><path d="M3 13.5c.6-2.6 2.4-4 5-4s4.4 1.4 5 4" /></svg>,
  products: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 2h6l1 3v8.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5l1-3z" /><path d="M4 5h8" /></svg>,
  distributors: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 6.5 8 3l6 3.5v6L8 14l-6-3.5z" /><path d="M8 7.5v6M2 6.5l6 3.5 6-3.5" /></svg>,
  messages: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2v-7z" /></svg>,
  subs: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M13 8a5 5 0 0 1-8.6 3.5M3 8a5 5 0 0 1 8.6-3.5" /><path d="M11.5 2v2.5H14M4.5 14v-2.5H2" /></svg>,
  stores: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 14s4.5-4.2 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.8 8 14 8 14z" /><circle cx="8" cy="6.5" r="1.6" /></svg>,
  coupons: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 5.5V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1.5a1.5 1.5 0 0 0 0 3V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8.5a1.5 1.5 0 0 0 0-3z" /><path d="M6.5 6l3 4M6.5 10l3-4" /></svg>,
};

const groups = [
  { label: 'Store', links: [
    ['/admin', 'Overview', 'overview'],
    ['/admin/orders', 'Orders', 'orders', 'pending'],
    ['/admin/subscriptions', 'Subscriptions', 'subs'],
    ['/admin/products', 'Products', 'products'],
    ['/admin/coupons', 'Coupons', 'coupons'],
    ['/admin/stores', 'Stores', 'stores'],
  ] },
  { label: 'Inbox', links: [
    ['/admin/messages', 'Messages', 'messages', 'messages'],
    ['/admin/distributors', 'Distributors', 'distributors', 'distributors'],
  ] },
  { label: 'People', links: [
    ['/admin/users', 'Users', 'users'],
  ] },
];

export default function AdminNav({ counts = {} }) {
  const p = usePathname();
  return (
    <nav className="adm-nav" aria-label="Admin sections">
      {groups.map((g) => (
        <div key={g.label} className="grp">
          <span className="lbl">{g.label}</span>
          {g.links.map(([href, label, icon, countKey]) => {
            const n = countKey ? counts[countKey] : 0;
            const on = href === '/admin' ? p === href : p.startsWith(href);
            return (
              <Link key={href} href={href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>
                {I[icon]}
                {label}
                {n > 0 && <span className="n" title={countKey === 'pending' ? `${n} to pack` : `${n} new`}>{n}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
