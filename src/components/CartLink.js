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
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5.5 8.5h13l-.9 10.2a1.5 1.5 0 0 1-1.5 1.3H7.9a1.5 1.5 0 0 1-1.5-1.3L5.5 8.5Z" />
          <path d="M8.75 8.5V7a3.25 3.25 0 0 1 6.5 0v1.5" />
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
