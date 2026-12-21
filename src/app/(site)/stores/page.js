import PageHero from '@/components/PageHero';
import StoreLocator from './StoreLocator';

export const metadata = {
  title: 'Store locator | Transform Performance Energy',
  description: 'Find Transform Performance Energy near you. Stockists, gyms and authorised distributors across India, searchable by city, area or pincode.',
};

export default function Stores() {
  return (
    <>
      <PageHero kick="Store locator" title="Find Transform near you" lead="Stockists, gyms and authorised distributors. Search by city, area or pincode, or use your location to see the nearest first." img="/assets/ban-court.webp" />
      <section className="prose-sec loc-sec">
        <div className="wrap">
          <StoreLocator />
          <div className="loc-foot">
            <div>
              <b>Can&apos;t find a store nearby?</b>
              <p>We ship across India from Ahmedabad, usually within 1–4 working days.</p>
            </div>
            <div className="ctas">
              <a className="btn" href="/product">Order online</a>
              <a className="btn ghost" href="/distributors">Stock Transform</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
