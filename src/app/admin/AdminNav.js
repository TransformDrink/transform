'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  ['/admin', 'Overview'],
  ['/admin/messages', 'Messages'],
  ['/admin/orders', 'Orders'],
  ['/admin/users', 'Users'],
  ['/admin/products', 'Products'],
];

export default function AdminNav() {
  const p = usePathname();
  return (
    <nav className="tabs" aria-label="Admin sections">
      {links.map(([href, label]) => (
        <Link key={href} href={href} className={p === href ? 'on' : ''}>{label}</Link>
      ))}
    </nav>
  );
}
