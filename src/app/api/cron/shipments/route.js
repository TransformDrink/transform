import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { syncShipments } from '@/lib/ithink';
import { expireStalePendingOrders } from '@/lib/orders';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/cron/shipments — scheduled by vercel.json. Pulls courier statuses from iThink so
 * orders move to shipped/delivered on their own, and cancels stale pending orders.
 * Protected by CRON_SECRET (Vercel sends it as a Bearer token) when the variable is set.
 */
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const db = createAdminClient();
  await expireStalePendingOrders(db);
  const result = await syncShipments(db, { force: true, limit: 200 });
  return NextResponse.json({ ok: true, ...result });
}
