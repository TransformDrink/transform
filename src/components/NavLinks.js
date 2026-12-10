'use client';

import { usePathname } from 'next/navigation';

export default function NavLinks({ links, className }) {
  const path = usePathname();
  return (
    <div className={className}>
      {links.map(([href, label]) => (
        <a key={href} href={href} className={path === href ? 'on' : ''} aria-current={path === href ? 'page' : undefined}>{label}</a>
      ))}
    </div>
  );
}
