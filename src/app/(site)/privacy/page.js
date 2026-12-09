import Legal from '@/components/Legal';
export const metadata = { title: 'Privacy Policy | Transform' };
export default function Privacy() {
  return (
    <Legal title="Privacy Policy" updated="8 December 2026">
      <p>This policy explains how M/s Transform ("Transform", "we") collects and uses your information when you use drinktransform.com and place orders with us. We are based at B-33 Suryavan Flats, Bodakdev, Ahmedabad, Gujarat 380054, India.</p>
      <h2>What we collect</h2>
      <ul>
        <li><b>Account details</b> — name, email and profile photo from Google when you sign in with Google, or your email address when you use an email sign-in link.</li>
        <li><b>Order details</b> — delivery address, phone number, items ordered and payment reference. Card and UPI details are handled by our payment partner (Razorpay) and never stored by us.</li>
        <li><b>Messages</b> — anything you send through the contact form or to info@drinktransform.com.</li>
        <li><b>Usage data</b> — standard server logs and cookies needed to keep you signed in.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To process and deliver your orders and manage subscriptions.</li>
        <li>To reply to your questions and provide support.</li>
        <li>To send order updates. We send marketing email only if you subscribe, and you can unsubscribe any time.</li>
        <li>To keep the site secure and prevent fraud.</li>
      </ul>
      <h2>Sharing</h2>
      <p>We share data only with service providers needed to run the business: Supabase (authentication and database hosting), Razorpay (payments), our delivery partners (name, phone and address for delivery) and Google (sign-in). We never sell your data.</p>
      <h2>Your rights</h2>
      <p>You can view and edit your profile from your account dashboard. To delete your account and data, email <a href="mailto:info@drinktransform.com">info@drinktransform.com</a> and we will action it within 7 working days, except where we must keep order records for tax purposes.</p>
      <h2>Cookies</h2>
      <p>We use only essential cookies for sign-in sessions. No advertising cookies.</p>
      <h2>Contact</h2>
      <p>Questions about privacy: <a href="mailto:info@drinktransform.com">info@drinktransform.com</a>.</p>
    </Legal>
  );
}
