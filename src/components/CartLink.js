'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cart';

/** Cart icon with a count badge for the site nav. Opens the cart drawer; on the cart page itself it is just the link. */
export default function CartLink({ className = '' }) {
  const { count, openCart } = useCart();
  const onCartPage = usePathname() === '/cart';

  return (
    <>
      <Link href="/cart" className={`cartlink ${className}`} aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`} onClick={(e) => { if (onCartPage || e.metaKey || e.ctrlKey) return; e.preventDefault(); openCart(); }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5.5 8.5h13l-.9 10.2a1.5 1.5 0 0 1-1.5 1.3H7.9a1.5 1.5 0 0 1-1.5-1.3L5.5 8.5Z" />
          <path d="M8.75 8.5V7a3.25 3.25 0 0 1 6.5 0v1.5" />
        </svg>
        <span>Cart</span>
        {count > 0 && <b className="n">{count}</b>}
      </Link>
    </>
  );
}
