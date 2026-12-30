import BuyTeaser from './BuyTeaser';
import BuyGallery, { FACTS } from './BuyGallery';
import StageCarousel from './StageCarousel';
import { POINTERS, POINTER_ICONS } from '@/lib/pointers';

export default function Story({ products = [] }) {
  return (
    <div id="story">
      <div id="canstage" aria-hidden="true">
        <div className="pin">
          <div id="canshadow" />
          <div id="can">
            <img src="/assets/can.webp" alt="" width="461" height="1200" fetchPriority="high" />
          </div>
        </div>
      </div>
      <section id="story-m" aria-label="The story">
        <div className="sm-head">
          <span className="k">{"Performance over stimulation"}</span>
          <h2>{"Made for the moment before training"}</h2>
          <p>{"Beyond the temporary rush. A purpose-built formula designed around the demands of performance."}</p>
        </div>
        <ol className="sm-steps">
          {POINTERS.map(([n, icon, title, body]) => (
            <li key={n}>
              <i className="ic" aria-hidden="true">{POINTER_ICONS[icon]}</i>
              <b>{n}</b>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <div className="sm-hint" aria-hidden="true"><i />{"Swipe"}</div>
      </section>
      <section className="chapter left fade" id="before">
        <div className="wrap">
          <div className="grid">
            <div className="copy">
              <span className="k">{"Performance over stimulation"}</span>
              <h2 className="rv">{"Made for the moment before training"}</h2>
              <p>{"Beyond the temporary rush. A purpose-built formula designed around the demands of performance, for the moment you get ready, focus on your session and begin the work."}</p>
              <ol className="pts">
                {POINTERS.map(([n, icon, title, body]) => (
                  <li key={n}>
                    <i className="ic" aria-hidden="true">{POINTER_ICONS[icon]}</i>
                    <div><b><small>{n}</small>{title}</b><span>{body}</span></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
      <section className="chapter right fade" id="control">
        <div className="wrap">
          <div className="grid">
            <div className="copy">
              <h2 className="rv">{"A formula with purpose"}</h2>
              <p className="lead">{"Not another energy drink, and not a supplement you have to measure and mix. Six performance ingredients and essential electrolytes, every quantity transparent, in a 330 ml can. Zero sugar."}</p>
            </div>
          </div>
        </div>
      </section>
      <section id="buy">
        <div className="wrap">
          <div className="pdp">
            <StageCarousel>
            <div className="stage">
              <div className="aura" aria-hidden="true"><i className="o1" /><i className="o2" /><i className="o3" /><i className="sweep" /></div>
              <div className="meta">
                <span>{"Citrus Blue"}</span>
                <span>{"330 ml · Zero sugar"}</span>
              </div>
              <img src="/assets/can.webp" alt="Transform Performance Energy, Citrus Blue, 330 ml can" width="461" height="1200" loading="lazy" />
              <div className="specs">
                <div>
                  <span>{"Caffeine"}</span>
                  <b>{"100 mg"}</b>
                </div>
                <div>
                  <span>{"Sugar"}</span>
                  <b>{"0 g"}</b>
                </div>
                <div>
                  <span>{"Serving"}</span>
                  <b>{"One can"}</b>
                </div>
                <div>
                  <span>{"Ingredients"}</span>
                  <b>{"6, stated"}</b>
                </div>
              </div>
              <div className="plinth" aria-hidden="true" />
            </div>
            <a className="slide" href="#formula"><img src="/assets/can-shot.webp" alt="" loading="lazy" /><span className="cap"><b>{"Ingredients & benefits"}</b><small>{"Six functional ingredients, every amount stated"}</small></span></a>
            <div className="slide"><img src="/assets/can-gym.webp" alt="" loading="lazy" /><span className="cap"><b>{"Pre-training ritual"}</b><small>{"One can as part of your routine before the session"}</small></span></div>
            <a className="slide pack" href="/product"><img src="/assets/can-wide.webp" alt="" loading="lazy" /><span className="cap"><b>{"Pack of 12"}</b><small>{"The performance pack. One pack, twelve sessions."}</small></span></a>
            <div className="slide nf">
              <b className="t">{"Nutrition facts"}</b>
              <small>{"Per 330 ml can"}</small>
              <dl>{FACTS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <small className="foot">{"Full panel as printed on the label."}</small>
            </div>
            </StageCarousel>
            <BuyTeaser products={products} />
          </div>
          <BuyGallery />
        </div>
      </section>
    </div>
  );
}
