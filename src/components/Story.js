export default function Story() {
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
            <form className="order" id="packform" noValidate aria-label="Order Transform">
              <p className="k">{"Performance energy · Citrus Blue"}</p>
              <h2 className="rv">{"Choose your pack"}</h2>
              <p className="lead">{"Citrus Blue, 330 ml, zero sugar. Pick a pack size for your training routine."}</p>
              <fieldset className="packs">
                <legend>{"Pack size"}</legend>
                <label>
                  <input type="radio" name="pack" value="12" />
                  <span>
                    <b>{"12"}</b>
                    <i>{"cans"}</i>
                  </span>
                </label>
                {' '}
                <label>
                  <input type="radio" name="pack" value="24" defaultChecked />
                  <span>
                    <b>{"24"}</b>
                    <i>{"cans"}</i>
                  </span>
                </label>
                {' '}
                <label>
                  <input type="radio" name="pack" value="36" />
                  <span>
                    <b>{"36"}</b>
                    <i>{"cans"}</i>
                  </span>
                </label>
              </fieldset>
              <div className="price">
                <span>{"Price per pack"}</span>
                <b>{"To be confirmed"}</b>
                <small>{"Final prices and checkout will be added when delivery and payment are ready."}</small>
              </div>
              <label className="subs">
                <span className="t">
                  <b>{"Subscribe and save"}</b>
                  <i>{"Delivered every 4 weeks. Pause or cancel any time before checkout."}</i>
                </span>
                <input type="checkbox" name="subscribe" role="switch" />
                <span className="sw" />
              </label>
              {' '}
              <button type="submit" className="btn lg">{"Buy now"}</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
