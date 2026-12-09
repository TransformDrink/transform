import Legal from '@/components/Legal';
export const metadata = { title: 'Refund & Cancellation Policy | Transform' };
export default function Refund() {
  return (
    <Legal title="Refund & Cancellation Policy" updated="8 December 2026">
      <h2>Cancelling an order</h2>
      <p>You can cancel an order free of charge until it is packed. Email <a href="mailto:info@drinktransform.com">info@drinktransform.com</a> with your order number. Once packed or shipped, the order cannot be cancelled.</p>
      <h2>Damaged, wrong or missing items</h2>
      <p>If cans arrive damaged, leaking, or the pack is wrong or incomplete, email us within <b>48 hours of delivery</b> with your order number and photos of the pack. We will send a replacement or issue a full refund for the affected items, including delivery charges.</p>
      <h2>Change of mind</h2>
      <p>Because Transform is a food product, we cannot accept returns of opened or unsealed packs. Sealed, undamaged packs may be returned within 7 days of delivery at your cost; refunds are issued once we receive and check the pack.</p>
      <h2>Subscriptions</h2>
      <p>Pause or cancel from your account dashboard any time before the next order is packed. Charges for an order already packed are not refundable except under the damaged-items policy above.</p>
      <h2>How refunds are paid</h2>
      <p>Refunds go back to the original payment method via Razorpay within 5–7 working days of approval. Bank processing may add a few days.</p>
      <h2>Contact</h2>
      <p><a href="mailto:info@drinktransform.com">info@drinktransform.com</a> · We reply within one working day.</p>
    </Legal>
  );
}
