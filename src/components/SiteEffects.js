'use client';

import { useEffect } from 'react';
import { initSite } from '@/lib/site';

export default function SiteEffects() {
  useEffect(() => {
    if (window.__transformInit) return;
    window.__transformInit = true;
    initSite();
  }, []);
  return null;
}
