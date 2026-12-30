/**
 * Four supporting tiles under the Buy Now area: ingredients & benefits, use case, nutrition facts, 12-pack.
 * The brief lists the final images as "to be supplied": the two photos and the 12-pack tile use existing
 * assets as stand-ins; swap the `src` values once the client sends the files.
 */
export const FACTS = [
  ['Caffeine', '100 mg'],
  ['L-Theanine', '100 mg'],
  ['L-Citrulline', '3 g'],
  ['Beta-Alanine', '2 g'],
  ['L-Tyrosine', '1 g'],
  ['Taurine', '660 mg'],
  ['Vitamin B6, B12', ''],
  ['Electrolytes (sodium + potassium)', '520 mg'],
  ['Sugar', '0 g'],
];

export default function BuyGallery() {
  return (
    <div className="bgal" aria-label="Know your can">
      <a className="bg-tile" href="#formula">
        <img src="/assets/can-shot.webp" alt="" loading="lazy" />
        <span className="cap"><b>{"Ingredients & benefits"}</b><small>{"Six functional ingredients, every amount stated"}</small></span>
      </a>
      <div className="bg-tile">
        <img src="/assets/can-gym.webp" alt="" loading="lazy" />
        <span className="cap"><b>{"Pre-training ritual"}</b><small>{"One can as part of your routine before the session"}</small></span>
      </div>
      <div className="bg-tile nfacts">
        <b className="t">{"Nutrition facts"}</b>
        <small>{"Per 330 ml can"}</small>
        <dl className="nf">
          {FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <small className="foot">{"Full panel as printed on the label."}</small>
      </div>
      <a className="bg-tile" href="/product">
        <img src="/assets/can-wide.webp" alt="" loading="lazy" className="wide" />
        <span className="cap"><b>{"Pack of 12"}</b><small>{"The performance pack. One pack, twelve sessions."}</small></span>
      </a>
    </div>
  );
}
