import { createAdminClient } from '@/lib/supabase/admin';
import { inr } from '@/lib/format';
import { saveProduct, deleteProduct } from '../actions';
import { Head } from '../ui';

function ProductForm({ p }) {
  return (
    <form action={saveProduct} className="prod-row">
      {p && <input type="hidden" name="id" value={p.id} />}
      <label className="wide">Name<input name="name" defaultValue={p?.name || ''} required placeholder="Pack of 6" /></label>
      <label>Variant<input name="variant" defaultValue={p?.variant || 'Citrus Blue'} /></label>
      <label>Cans per pack<input name="pack_size" type="number" min="1" defaultValue={p?.pack_size || 1} required /></label>
      <label>MRP ₹<input name="mrp_inr" type="number" min="0" step="1" defaultValue={p?.mrp_inr ?? ''} placeholder="120 × cans" /></label>
      <label>Price ₹<input name="price_inr" type="number" min="0" step="1" defaultValue={p?.price_inr ?? ''} placeholder="TBD" /></label>
      <label>Subscription ₹<input name="sub_price_inr" type="number" min="0" step="1" defaultValue={p?.sub_price_inr ?? ''} placeholder="none" /></label>
      <label>Intervals (days)<input name="sub_intervals" defaultValue={(p?.sub_intervals || []).join(',')} placeholder="14,30" /></label>
      <label className="wide">Badge<input name="badge" defaultValue={p?.badge || ''} placeholder="Best value per can" /></label>
      <label>Sort order<input name="sort" type="number" defaultValue={p?.sort ?? 0} /></label>
      <label>Parcel weight (kg)<input name="weight_kg" type="number" min="0" step="0.01" defaultValue={p?.weight_kg ?? ''} placeholder="2.3" /></label>
      <label>Length (cm)<input name="length_cm" type="number" min="0" step="0.1" defaultValue={p?.length_cm ?? ''} placeholder="21" /></label>
      <label>Width (cm)<input name="width_cm" type="number" min="0" step="0.1" defaultValue={p?.width_cm ?? ''} placeholder="14" /></label>
      <label>Height (cm)<input name="height_cm" type="number" min="0" step="0.1" defaultValue={p?.height_cm ?? ''} placeholder="14" /></label>
      <div className="save">
        <label className="chk"><input name="active" type="checkbox" defaultChecked={p ? p.active : true} /> Visible on site</label>
        <button className="btn sm">{p ? 'Save changes' : 'Add product'}</button>
      </div>
    </form>
  );
}

export default async function Products() {
  const db = createAdminClient();
  const { data: rows } = await db.from('products').select('*').order('sort');

  return (
    <>
      <Head title="Products & pricing">
        Savings on the site are calculated against MRP (₹120 per can). Leave Subscription ₹ empty to sell a pack one-time only. Intervals: 14 = every 2 weeks, 30 = monthly. Parcel weight and box size are sent to iThink Logistics when a shipment is booked.
      </Head>

      {(rows || []).map((p) => (
        <article key={p.id} className="card prod-card">
          <div className="prod-top">
            <h3>{p.name}</h3>
            <span className="meta">{p.variant} · {p.pack_size} cans · {p.price_inr != null ? inr(p.price_inr) : 'price TBD'}{p.sub_price_inr != null && <> · subscribe {inr(p.sub_price_inr)}</>}</span>
            <span className={`pill-tag ${p.active ? 'active' : ''}`}>{p.active ? 'live' : 'hidden'}</span>
            <form action={deleteProduct.bind(null, p.id)}><button className="btn sm ghost-dark danger">Delete</button></form>
          </div>
          <ProductForm p={p} />
        </article>
      ))}

      <article className="card prod-card">
        <div className="prod-top"><h3>Add a product</h3><span className="meta">New pack size or variant</span></div>
        <ProductForm />
      </article>
    </>
  );
}
