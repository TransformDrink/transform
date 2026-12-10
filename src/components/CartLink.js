'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/cart';

/** Cart icon with a count badge for the site nav, plus the "added to cart" toast. */
export default function CartLink({ className = '' }) {
  const { count, flash, dismissFlash } = useCart();

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(dismissFlash, 3200);
    return () => clearTimeout(t);
  }, [flash, dismissFlash]);

  return (
    <>
      <Link href="/cart" className={`cartlink ${className}`} aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M3 4h2l1.6 9.2a1 1 0 0 0 1 .8h7.2a1 1 0 0 0 1-.8L17 7H6.2" />
          <circle cx="8.5" cy="16.5" r="1" /><circle cx="14.5" cy="16.5" r="1" />
        </svg>
        <span>Cart</span>
        {count > 0 && <b className="n">{count}</b>}
      </Link>
      {flash && (
        <div className="cart-toast" role="status">
          <span>Added {flash.qty > 1 ? `${flash.qty} × ` : ''}{flash.name || 'to cart'}</span>
          <Link href="/cart">View cart →</Link>
        </div>
      )}
    </>
  );
}
