'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Cart = list of { product_id, qty } kept in localStorage (one-time purchases only;
 * subscriptions go straight from the product page to checkout).
 */
const KEY = 'tf_cart_v1';
const MAX_QTY = 20;
const CartCtx = createContext(null);

function read() {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(KEY) : null;
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((l) => l && l.product_id && Number(l.qty) > 0) : [];
  } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [flash, setFlash] = useState(null); // { name, qty } of the last add, shown in the drawer
  const [open, setOpen] = useState(false); // slide-in cart drawer

  useEffect(() => {
    // Defer the localStorage read to after hydration so server and client markup match.
    const t = setTimeout(() => { setItems(read()); setReady(true); }, 0);
    const onStorage = (e) => { if (e.key === KEY) setItems(read()); };
    window.addEventListener('storage', onStorage);
    return () => { clearTimeout(t); window.removeEventListener('storage', onStorage); };
  }, []);

  const persist = useCallback((next) => {
    setItems(next);
    try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  }, []);

  const add = useCallback((product_id, qty = 1, name = '') => {
    const cur = read();
    const i = cur.findIndex((l) => l.product_id === product_id);
    if (i >= 0) cur[i] = { ...cur[i], qty: Math.min(MAX_QTY, Number(cur[i].qty) + qty) };
    else cur.push({ product_id, qty: Math.min(MAX_QTY, qty) });
    persist(cur);
    setFlash({ name, qty, at: Date.now() });
    setOpen(true);
  }, [persist]);

  const setQty = useCallback((product_id, qty) => {
    const cur = read().map((l) => (l.product_id === product_id ? { ...l, qty: Math.max(0, Math.min(MAX_QTY, qty)) } : l)).filter((l) => l.qty > 0);
    persist(cur);
  }, [persist]);

  const remove = useCallback((product_id) => persist(read().filter((l) => l.product_id !== product_id)), [persist]);
  const clear = useCallback(() => persist([]), [persist]);

  const value = useMemo(() => ({
    items, ready, add, setQty, remove, clear,
    count: items.reduce((s, l) => s + Number(l.qty), 0),
    flash, dismissFlash: () => setFlash(null),
    open, openCart: () => setOpen(true), closeCart: () => setOpen(false),
  }), [items, ready, add, setQty, remove, clear, flash, open]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
