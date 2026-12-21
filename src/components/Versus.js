export default function Versus() {
  return (
    <section id="versus" aria-labelledby="versus-h">
      <div className="wrap">
        <span className="k vs-k">{"Performance over stimulation"}</span>
        <h2 id="versus-h" className="rv">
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
        <div className="vs-why">
          <article>
            <h4>{"Stimulation is a feeling"}</h4>
            <p>{"Conventional energy drinks are built around a sugar and caffeine hit. The rush arrives fast, peaks early and leaves the same way, often before the session is over."}</p>
          </article>
          <article>
            <h4>{"Performance is a result"}</h4>
            <p>{"Transform pairs 100 mg caffeine with 100 mg L-Theanine for steady focus, and adds L-Citrulline, Beta-Alanine, L-Tyrosine, Taurine and electrolytes chosen for the demands of training."}</p>
          </article>
          <article>
            <h4>{"A difference you can read"}</h4>
            <p>{"Every quantity is printed on the label. Zero sugar. No proprietary blends. Nothing in the can that does not have a job to do."}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
