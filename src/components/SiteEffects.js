'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { initSite, initCommon } from '@/lib/site';

export default function SiteEffects() {
  const pathname = usePathname();
  useEffect(() => {
    const key = pathname === '/' ? 'home' : 'inner';
    if (window.__transformInit === key) return;
    window.__transformInit = key;
    try {
      if (key === 'home') initSite(); else initCommon();
    } catch (e) {
      console.error('site init', e);
    }
  }, [pathname]);
  return null;
}
