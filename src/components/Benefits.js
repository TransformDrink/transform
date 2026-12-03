export default function Benefits() {
  return (
    <section id="benefits">
      <div className="wrap">
        <div className="grid">
          <div className="head">
            <h2 className="rv">{"Ingredient benefits"}</h2>
            <p>{"What each part of the formula is there to do. Every amount is stated on the can."}</p>
            <div className="cnt">
              <b id="bcur">{"01"}</b>
              {"/ 06"}
            </div>
          </div>
          <ol id="blist">
            <li>
              <i>{"01"}</i>
              <div>
                <h3>{"Alertness"}</h3>
                <p>{"100 mg caffeine to support alertness and attention."}</p>
                <div className="by">
                  {"Backed by "}
                  <b>{"Caffeine, 100 mg"}</b>
                </div>
              </div>
            </li>
            <li>
              <i>{"02"}</i>
              <div>
                <h3>{"The 1:1 pairing"}</h3>
                <p>{"100 mg caffeine. 100 mg L-Theanine. A deliberate pairing of two studied ingredients."}</p>
                <div className="by">
                  {"Backed by "}
                  <b>{"Caffeine 100 mg, L-Theanine 100 mg"}</b>
                </div>
              </div>
            </li>
            <li>
              <i>{"03"}</i>
              <div>
                <h3>{"High-intensity formula"}</h3>
                <p>{"2 g beta-alanine, an ingredient researched for its role in high-intensity exercise."}</p>
                <div className="by">
                  {"Backed by "}
                  <b>{"Beta-Alanine, 2 g"}</b>
                </div>
              </div>
            </li>
            <li>
              <i>{"04"}</i>
              <div>
                <h3>{"Nitric oxide pathway"}</h3>
                <p>{"3 g L-citrulline, a precursor involved in nitric oxide production."}</p>
                <div className="by">
                  {"Backed by "}
                  <b>{"L-Citrulline, 3 g"}</b>
                </div>
              </div>
            </li>
            <li>
              <i>{"05"}</i>
              <div>
                <h3>{"Essential electrolytes"}</h3>
                <p>{"Sodium + potassium to complement your hydration routine."}</p>
                <div className="by">
                  {"Backed by "}
                  <b>{"Sodium, potassium"}</b>
                </div>
              </div>
            </li>
            <li>
              <i>{"06"}</i>
              <div>
                <h3>{"Energy metabolism"}</h3>
                <p>{"Vitamins B6 and B12 contribute to normal energy-yielding metabolism. Zero sugar: 0 g per can."}</p>
                <div className="by">
                  {"Backed by "}
                  <b>{"B6, B12, zero sugar"}</b>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
