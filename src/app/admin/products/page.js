import { createAdminClient } from '@/lib/supabase/admin';
import { saveProduct, deleteProduct } from '../actions';

function ProductForm({ p }) {
  return (
    <form action={saveProduct} className="prod-row">
      {p && <input type="hidden" name="id" value={p.id} />}
      <label>Name<input name="name" defaultValue={p?.name || ''} required placeholder="Pack of 6" /></label>
      <label>Variant<input name="variant" defaultValue={p?.variant || 'Citrus Blue'} /></label>
      <label>Cans<input name="pack_size" type="number" min="1" defaultValue={p?.pack_size || 1} required /></label>
      <label>Price ₹<input name="price_inr" type="number" min="0" step="1" defaultValue={p?.price_inr ?? ''} placeholder="TBD" /></label>
      <label>Compare ₹<input name="compare_at_inr" type="number" min="0" step="1" defaultValue={p?.compare_at_inr ?? ''} /></label>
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
        <p className="muted">Leave price empty until packs are priced — the site shows "Price coming soon".</p>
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
