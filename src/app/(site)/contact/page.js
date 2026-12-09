import PageHero from '@/components/PageHero';
import ContactForm from './ContactForm';

export const metadata = { title: 'Contact | Transform Performance Energy' };

export default function Contact() {
  return (
    <>
      <PageHero kick="Contact" title="Talk to Transform" lead="Orders, subscriptions, wholesale, athletes — one inbox, real replies within a working day." />
      <section className="prose-sec">
        <div className="wrap contact-grid">
          <aside className="contact-side">
            <h2>Reach us</h2>
            <dl>
              <dt>Email</dt><dd><a href="mailto:info@drinktransform.com">info@drinktransform.com</a></dd>
              <dt>Instagram</dt><dd><a href="https://instagram.com/drink_transform" target="_blank" rel="noreferrer">@drink_transform</a></dd>
              <dt>Office</dt><dd>B-33 Suryavan Flats, Near Mother Dairy,<br />Judges Bunglow Road, Bodakdev,<br />Ahmedabad, Gujarat 380054</dd>
              <dt>Hours</dt><dd>Mon–Sat, 10:00–19:00 IST</dd>
            </dl>
            <p className="muted small">Wholesale, gyms and events: mention your requirement and city — we'll send a pack sheet.</p>
          </aside>
          <div className="contact-main">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
