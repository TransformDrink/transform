import PageHero from '@/components/PageHero';
import DistributorForm from './DistributorForm';

export const metadata = {
  title: 'Distributor Connect | Transform Performance Energy',
  description: 'Stock Transform Performance Energy. Distributors, wholesalers, retail stores and gyms: send a trade enquiry and get a pack sheet and pricing.',
};

const WHY = [
  ['Premium positioning', 'A performance energy drink for athletes, not another sugar hit. A clear story your buyers understand in one line.'],
  ['Full trade support', 'Pack sheets, point-of-sale material, athlete content and launch support for your outlets.'],
  ['Reliable supply', 'Shipped from Ahmedabad across India in packs of 6, 12 and 24. Consistent stock, clear lead times.'],
];

export default function Distributors() {
  return (
    <>
      <PageHero kick="Distributor Connect" title="Partner with Transform" lead="Distributors, wholesalers, retail stores and gyms: tell us about your business and our trade team will come back with a pack sheet, pricing and next steps." img="/assets/ban-turf.webp" />
      <section className="prose-sec">
        <div className="wrap contact-grid dist-grid">
          <aside className="contact-side">
            <h2>Why stock Transform</h2>
            <ol className="dist-why">
              {WHY.map(([t, b]) => <li key={t}><b>{t}</b><span>{b}</span></li>)}
            </ol>
            <dl>
              <dt>Trade desk</dt><dd><a href="mailto:info@drinktransform.com">info@drinktransform.com</a></dd>
              <dt>Office</dt><dd>B-33 Suryavan Flats, Near Mother Dairy,<br />Judges Bunglow Road, Bodakdev,<br />Ahmedabad, Gujarat 380054</dd>
              <dt>Hours</dt><dd>Mon–Sat, 10:00–19:00 IST</dd>
            </dl>
            <p className="muted small">Already a stockist? <a href="/stores">Check your listing</a> on the store locator.</p>
          </aside>
          <div className="contact-main">
            <h2 className="dist-h">Distributor enquiry</h2>
            <DistributorForm />
          </div>
        </div>
      </section>
    </>
  );
}
