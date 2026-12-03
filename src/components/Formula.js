export default function Formula() {
  return (
    <section id="formula">
      <div className="wrap">
        <div className="grid">
          <div className="head">
            <span className="k">{"What's in your can"}</span>
            <h2 className="rv">{"The science behind the performance"}</h2>
            <p>{"Every ingredient has a purpose. Every dose has a place. Zero sugar. No unnecessary stimulation. Just purposeful fuel for those who refuse to settle."}</p>
          </div>
          <div className="note">{"Amounts per 330 ml can. Full nutrition information is on the product label."}</div>
          <div className="fx">
            <div className="tabs" role="tablist" aria-label="Ingredients">
              <button type="button" role="tab" aria-selected="true" id="ft0" aria-controls="fp0">
                <span className="n">{"Caffeine"}</span>
                <span className="a">
                  {"100"}
                  <small>{"mg"}</small>
                </span>
              </button>
              <button type="button" role="tab" aria-selected="false" id="ft1" aria-controls="fp1">
                <span className="n">{"L-Theanine"}</span>
                <span className="a">
                  {"100"}
                  <small>{"mg"}</small>
                </span>
              </button>
              <button type="button" role="tab" aria-selected="false" id="ft2" aria-controls="fp2">
                <span className="n">{"L-Citrulline"}</span>
                <span className="a">
                  {"3"}
                  <small>{"g"}</small>
                </span>
              </button>
              <button type="button" role="tab" aria-selected="false" id="ft3" aria-controls="fp3">
                <span className="n">{"Beta-Alanine"}</span>
                <span className="a">
                  {"2"}
                  <small>{"g"}</small>
                </span>
              </button>
              <button type="button" role="tab" aria-selected="false" id="ft4" aria-controls="fp4">
                <span className="n">{"L-Tyrosine"}</span>
                <span className="a">
                  {"1"}
                  <small>{"g"}</small>
                </span>
              </button>
              <button type="button" role="tab" aria-selected="false" id="ft5" aria-controls="fp5">
                <span className="n">{"Taurine"}</span>
                <span className="a">
                  {"660"}
                  <small>{"mg"}</small>
                </span>
              </button>
            </div>
            <div className="panel">
              <div className="bar" aria-hidden="true">
                <i />
              </div>
              <div role="tabpanel" id="fp0" aria-labelledby="ft0" className="on">
                <span className="role">{"Alertness"}</span>
                <div className="big">
                  <span className="num" data-n="100">{"100"}</span>
                  <small>{"mg"}</small>
                </div>
                <h3>{"Caffeine"}</h3>
                <p>{"A measured dose of caffeine to support alertness and attention when it's time to train."}</p>
                <p className="fn">{"Paired 1:1 with L-Theanine."}</p>
              </div>
              <div role="tabpanel" id="fp1" aria-labelledby="ft1">
                <span className="role">{"Focus"}</span>
                <div className="big">
                  <span className="num" data-n="100">{"100"}</span>
                  <small>{"mg"}</small>
                </div>
                <h3>{"L-Theanine"}</h3>
                <p>{"Paired with caffeine in a 1:1 ratio. Both ingredients have been studied for their roles in attention and cognitive performance."}</p>
                <p className="fn">{"The 1:1 pairing: 100 mg caffeine, 100 mg L-Theanine."}</p>
              </div>
              <div role="tabpanel" id="fp2" aria-labelledby="ft2">
                <span className="role">{"Nitric oxide"}</span>
                <div className="big">
                  <span className="num" data-n="3">{"3"}</span>
                  <small>{"g"}</small>
                </div>
                <h3>{"L-Citrulline"}</h3>
                <p>{"A precursor involved in nitric oxide production, included to support the body's nitric oxide pathway."}</p>
                <p className="fn">{"3 g per can."}</p>
              </div>
              <div role="tabpanel" id="fp3" aria-labelledby="ft3">
                <span className="role">{"High intensity"}</span>
                <div className="big">
                  <span className="num" data-n="2">{"2"}</span>
                  <small>{"g"}</small>
                </div>
                <h3>{"Beta-Alanine"}</h3>
                <p>{"A well-researched ingredient involved in muscle carnosine synthesis, studied for its role in high-intensity exercise."}</p>
                <p className="fn">{"Its benefits are associated with consistent supplementation over time."}</p>
              </div>
              <div role="tabpanel" id="fp4" aria-labelledby="ft4">
                <span className="role">{"Drive"}</span>
                <div className="big">
                  <span className="num" data-n="1">{"1"}</span>
                  <small>{"g"}</small>
                </div>
                <h3>{"L-Tyrosine"}</h3>
                <p>{"An amino acid and precursor to catecholamine neurotransmitters, including dopamine and noradrenaline."}</p>
                <p className="fn">{"1 g per can."}</p>
              </div>
              <div role="tabpanel" id="fp5" aria-labelledby="ft5">
                <span className="role">{"Formula"}</span>
                <div className="big">
                  <span className="num" data-n="660">{"660"}</span>
                  <small>{"mg"}</small>
                </div>
                <h3>{"Taurine"}</h3>
                <p>{"A naturally occurring compound found in the body, included as part of our performance-focused formula."}</p>
                <p className="fn">{"660 mg per can."}</p>
              </div>
              <img className="ghost" src="/assets/can.webp" alt="" aria-hidden="true" />
            </div>
          </div>
          <div className="also">
            <div>
              <b>{"Sodium + potassium"}</b>
              <span>{"Essential electrolytes to complement your hydration routine."}</span>
            </div>
            <div>
              <b>{"Vitamin B6 + B12"}</b>
              <span>{"Contribute to normal energy-yielding metabolism."}</span>
            </div>
            <div>
              <b>{"Zero sugar"}</b>
              <span>{"0 g sugar per can."}</span>
            </div>
            <div>
              <b>{"330 ml"}</b>
              <span>{"Ready to drink. Nothing to measure or mix."}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
