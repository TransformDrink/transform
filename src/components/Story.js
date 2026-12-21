import BuyTeaser from './BuyTeaser';
import BuyGallery from './BuyGallery';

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
        <div className="sm-hero">
          <img src="/assets/can-gym.webp" alt="" loading="lazy" width="832" height="1248" />
          <div className="t">
            <span className="k">{"The session"}</span>
            <h2>{"Built for the work before the win"}</h2>
          </div>
        </div>
        <ol className="sm-steps">
          <li><b>{"01"}</b><div><h3>{"Made for the moment before training"}</h3><p>{"A ready-to-drink performance energy drink for the moment you get ready, focus on your session and begin the work."}</p></div></li>
          <li><b>{"02"}</b><div><h3>{"Focused, not wired"}</h3><p>{"100 mg caffeine paired 1:1 with 100 mg L-Theanine. Steady energy for the session, no spike-and-crash."}</p></div></li>
          <li><b>{"03"}</b><div><h3>{"A formula with purpose"}</h3><p>{"Six performance ingredients and essential electrolytes, every quantity on the label. 330 ml. Zero sugar."}</p></div></li>
          <li><b>{"04"}</b><div><h3>{"Made for athletes"}</h3><p>{"For people who train with intent: in the gym, on the track, on the court, or wherever they put in the work."}</p></div></li>
        </ol>
      </section>
      <section className="chapter left fade" id="before">
        <div className="wrap">
          <div className="grid">
            <div className="copy">
              <h2 className="rv">{"Made for the moment before training"}</h2>
              <p>{"Transform is a ready-to-drink performance energy drink for athletes and people who train. It's made for the moment you get ready, focus on your session and begin the work."}</p>
              <ul className="list">
                <li>
                  <b>{"Energy for your session"}</b>
                  <span>{"100 mg caffeine, measured for a training session rather than a jolt."}</span>
                </li>
                <li>
                  <b>{"Focus on the work"}</b>
                  <span>{"Paired 1:1 with 100 mg L-Theanine for attention that lasts the session."}</span>
                </li>
                <li>
                  <b>{"Made for athletes"}</b>
                  <span>{"For people who train with purpose: in the gym, on the track, on the court, or wherever they put in the work."}</span>
                </li>
              </ul>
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
            <div className="stage">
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
            </div>
            <BuyTeaser products={products} />
          </div>
          <BuyGallery />
        </div>
      </section>
    </div>
  );
}
