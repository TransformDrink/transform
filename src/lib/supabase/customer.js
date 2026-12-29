/**
 * Storefront identity helper (browser). Admin accounts belong to HQ only: on the public site
 * they count as signed out, so nav, dashboard and checkout never treat them as a customer.
 */
export async function getCustomer(supabase) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: p } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return p?.role === 'admin' ? null : user;
}
