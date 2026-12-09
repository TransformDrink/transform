import { createAdminClient } from '@/lib/supabase/admin';
import { saveProduct, deleteProduct } from '../actions';

function ProductForm({ p }) {
  return (
    <form action={saveProduct} className="prod-row">
      {p && <input type="hidden" name="id" value={p.id} />}
      <label>Name<input name="name" defaultValue={p?.name || ''} required placeholder="Pack of 6" /></label>
      <label>Variant<input name="variant" defaultValue={p?.variant || 'Citrus Blue'} /></label>
      <label>Cans<input name="pack_size" type="number" min="1" defaultValue={p?.pack_size || 1} required /></label>
      <label>MRP ₹<input name="mrp_inr" type="number" min="0" step="1" defaultValue={p?.mrp_inr ?? ''} placeholder="120 × cans" /></label>
      <label>Price ₹<input name="price_inr" type="number" min="0" step="1" defaultValue={p?.price_inr ?? ''} placeholder="TBD" /></label>
      <label>Subscription ₹<input name="sub_price_inr" type="number" min="0" step="1" defaultValue={p?.sub_price_inr ?? ''} placeholder="none" /></label>
      <label>Intervals (days)<input name="sub_intervals" defaultValue={(p?.sub_intervals || []).join(',')} placeholder="14,30" /></label>
      <label>Badge<input name="badge" defaultValue={p?.badge || ''} placeholder="Best value per can" /></label>
      <label>Sort<input name="sort" type="number" defaultValue={p?.sort ?? 0} /></label>
      <label className="chk"><input name="active" type="checkbox" defaultChecked={p ? p.active : true} /> Active</label>
      <button className="btn sm">{p ? 'Save' : 'Add'}</button>
    </form>
  );
}

export default async function Products() {
  const db = createAdminClient();
  const { data: rows } = await db.from('products').select('*').order('sort');
  return (
    <>
      <article className="card">
        <h2>Products & pricing</h2>
        <p className="muted">Savings on the site are calculated against MRP (₹120 per can). Leave Subscription ₹ empty to sell a pack one-time only. Intervals: 14 = every 2 weeks, 30 = monthly.</p>
        {(rows || []).map((p) => (
          <div key={p.id} className="prod">
            <ProductForm p={p} />
            <form action={deleteProduct.bind(null, p.id)}><button className="btn sm ghost-dark danger">Delete</button></form>
          </div>
        ))}
      </article>
      <article className="card">
        <h2>Add product</h2>
        <ProductForm />
      </article>
    </>
  );
}
