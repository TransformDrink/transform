/** Performance over Stimulation: the five approved pointers, placed directly after the hero. Copy is client-approved; do not edit wording. */
const ICONS = {
  bolt: <svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" /></svg>,
  target: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /></svg>,
  flask: <svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5.5 9A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3L14 9V3" /><path d="M7.5 15h9" /></svg>,
  minus: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>,
  repeat: <svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 13.6-5.7L20 8" /><path d="M20 4v4h-4" /><path d="M20 12a8 8 0 0 1-13.6 5.7L4 16" /><path d="M4 20v-4h4" /></svg>,
};

const POINTS = [
  ['01', 'bolt', 'Beyond Conventional Energy', 'A performance-first approach to fuel, designed for those who demand more from their training.'],
  ['02', 'target', 'Designed Around Training', 'Supports energy, focus and muscular endurance to help you perform at your best.'],
  ['03', 'flask', 'Every Ingredient Has a Purpose', 'Functional ingredients. Transparent quantities. A formula engineered with intention.'],
  ['04', 'minus', 'Nothing Unnecessary', 'Zero sugar. Purposeful formulation. No compromise on performance.'],
  ['05', 'repeat', 'Make Preparation a Ritual', 'Make Transform part of your pre-training routine. Prepare with purpose. Perform with intent.'],
];

export default function Pointers() {
  return (
    <section id="pos" aria-labelledby="pos-h">
      <div className="wrap">
        <div className="pos-head">
          <h2 id="pos-h" className="rv">{"PERFORMANCE OVER STIMULATION"}</h2>
          <p className="pos-sub"><em>{"Beyond the temporary rush. A purpose-built formula designed around the demands of performance."}</em></p>
        </div>
        <ol className="pos-grid">
          {POINTS.map(([n, icon, title, body]) => (
            <li key={n}>
              <span className="n">{n}</span>
              <i className="ic" aria-hidden="true">{ICONS[icon]}</i>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
