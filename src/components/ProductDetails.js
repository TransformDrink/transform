/** Product details accordion (what's in the can, delivery, subscription). */
export default function ProductDetails() {
  return (
    <div className="pdp-faq">
          <details>
            <summary><span>What&apos;s in your can</span><i aria-hidden="true" /></summary>
            <p>100 mg caffeine paired 1:1 with 100 mg L-Theanine, plus 3 g L-Citrulline, 2 g Beta-Alanine, 1 g L-Tyrosine, 660 mg Taurine, vitamins B6 and B12, and sodium and potassium electrolytes. Every amount is stated on the label. <a href="/#formula">See the full formula →</a></p>
          </details>
          <details>
            <summary><span>Delivery &amp; returns</span><i aria-hidden="true" /></summary>
            <p>Shipped from Ahmedabad by courier across India, usually within 1–4 working days of pickup. You get a tracking link in your account as soon as the parcel is booked. Damaged or wrong items are replaced or refunded, see our <a href="/refund">refund policy</a>.</p>
          </details>
          <details>
            <summary><span>Subscribe &amp; save</span><i aria-hidden="true" /></summary>
            <p>Pick a pack, choose every 2 weeks or monthly, and we charge and ship on that schedule. Skip, pause, change the frequency or cancel any time from your account, no lock-in.</p>
          </details>
    </div>
  );
}
