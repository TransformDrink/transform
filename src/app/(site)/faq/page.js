import PageHero from '@/components/PageHero';

export const metadata = { title: 'FAQ | Transform Performance Energy' };

const groups = [
  ['Product', [
    ['What is Transform?', 'Transform is Performance Energy — a ready-to-drink energy drink made for athletes and people who train with intent. 330 ml can, Citrus Blue flavour, zero sugar.'],
    ['What\'s in a can?', 'Caffeine 100 mg, L-Theanine 100 mg, L-Citrulline 3 g, Beta-Alanine 2 g, L-Tyrosine 1 g, Taurine 660 mg, Vitamin B6, Vitamin B12 and 520 mg electrolytes (sodium + potassium). Zero sugar. The full ingredient list and nutrition panel are printed on the can.'],
    ['How does it taste?', 'Bold citrus with a refreshing twist — built to be drinkable cold, fast, before a session.'],
    ['When should I drink it?', 'Follow the serving instructions on the can. Most people drink one can 20–30 minutes before training.'],
    ['Why does my skin tingle?', 'That is Beta-Alanine (paresthesia). It is harmless, temporary and well documented — it is not an allergic reaction.'],
    ['Is it suitable for vegetarians?', 'Yes. Transform contains no animal-derived ingredients.'],
    ['Who should not drink Transform?', 'Not recommended for children, pregnant or breastfeeding women, or people sensitive to caffeine. If you have a medical condition, speak to your doctor first.'],
  ]],
  ['Orders & delivery', [
    ['Which pack sizes are available?', 'Single cans and packs of 6, 12 and 24. Pricing is shown on the product section once announced.'],
    ['Where do you deliver?', 'We currently deliver within Ahmedabad (PIN codes starting 38). Enter your PIN code in the order panel to check availability. More cities soon.'],
    ['How long does delivery take?', 'Ahmedabad orders usually arrive in 1–3 working days. The estimated time is shown at checkout.'],
    ['How do subscriptions work?', 'Choose a pack and a delivery frequency. You can pause, skip or cancel any time from your account dashboard.'],
    ['Can I change or cancel an order?', 'Email info@drinktransform.com with your order number within 2 hours of ordering and we will do our best. Once packed, see our Refund Policy.'],
  ]],
  ['Account & support', [
    ['Do I need an account to order?', 'An account lets you track orders and manage subscriptions. Sign in with Google or an email link — no password to remember.'],
    ['How do I contact you?', 'Email info@drinktransform.com or use the contact form. We reply within one working day.'],
    ['Wholesale, gyms and events?', 'We work with gyms, clubs and events across Gujarat. Write to info@drinktransform.com with your requirement.'],
  ]],
];

export default function FAQ() {
  return (
    <>
      <PageHero kick="Good to know" title="Questions, answered" lead="Everything about the can, the formula, delivery and your account. Still stuck? Email info@drinktransform.com." />
      <section className="prose-sec">
        <div className="wrap faq-wrap">
          {groups.map(([g, qs]) => (
            <div key={g} className="faq-group">
              <h2>{g}</h2>
              <div className="faq-list">
                {qs.map(([q, a]) => (
                  <details key={q}><summary>{q}</summary><p>{a}</p></details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
