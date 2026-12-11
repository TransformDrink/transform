export default function Versus() {
  return (
    <section id="versus">
      <div className="wrap">
        <h2 className="rv">
          <span className="ln">
            <em>
              {"Feel something "}
              <span className="hl">{"vs"}</span>
              {" do something"}
            </em>
          </span>
        </h2>
        <p className="sub">{"Most energy drinks are built to make you feel something. Transform is built to help you do something."}</p>
        <div className="vs">
          <div className="side">
            <span className="k">{"Most energy drinks"}</span>
            <h3>
              {"Feel"}
              <br className="br-d" />
              {"something"}
            </h3>
            <ul>
              <li>
                <i />
                {"A sugar spike, then the drop"}
              </li>
              <li>
                <i />
                {"Caffeine dosed for a jolt"}
              </li>
              <li>
                <i />
                {"Proprietary blends you can't check"}
              </li>
              <li>
                <i />
                {"Made for anyone, any time"}
              </li>
            </ul>
          </div>
          <div className="mid" aria-hidden="true">{"VS"}</div>
          <div className="side us">
            <span className="k">{"Transform"}</span>
            <h3>
              {"Do"}
              <br className="br-d" />
              {"something"}
            </h3>
            <ul>
              <li>
                <i>{"✓"}</i>
                {"Zero sugar, nothing to crash from"}
              </li>
              <li>
                <i>{"✓"}</i>
                {"100 mg caffeine, measured for the work"}
              </li>
              <li>
                <i>{"✓"}</i>
                {"Six ingredients, every amount stated"}
              </li>
              <li>
                <i>{"✓"}</i>
                {"Made for athletes, for the session"}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
