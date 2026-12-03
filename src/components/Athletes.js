export default function Athletes() {
  return (
    <section id="athletes">
      <div className="wrap">
        <div className="head">
          <div>
            <span className="k">{"Transform Athletes"}</span>
            <h2 className="rv">{"Different sports, one commitment"}</h2>
            <p>{"Rising athletes from different sports, training with Transform through their season. Their work is personal. The performance is shared."}</p>
          </div>
          <div className="nav">
            <button type="button" id="aprev" aria-label="Previous">{"←"}</button>
            <button type="button" id="anext" aria-label="Next">{"→"}</button>
          </div>
        </div>
      </div>
      <div className="track" id="track">
        <a className="card" href="#athletes">
          <img src="/assets/lifestyle.webp" alt="" loading="lazy" />
          <span className="num">{"01"}</span>
          <span className="sport">{"Track"}</span>
          <span className="name">
            {"Athlete"}
            <br />
            {"name"}
          </span>
          <span className="d">{"1500 m. Ahmedabad."}</span>
        </a>
        {' '}
        <a className="card" href="#athletes">
          <img src="/assets/ath-strength.webp" alt="" loading="lazy" />
          <span className="num">{"02"}</span>
          <span className="sport">{"Strength"}</span>
          <span className="name">
            {"Athlete"}
            <br />
            {"name"}
          </span>
          <span className="d">{"Powerlifting. Ahmedabad."}</span>
        </a>
        {' '}
        <a className="card" href="#athletes">
          <img src="/assets/ath-track.webp" alt="" loading="lazy" />
          <span className="num">{"03"}</span>
          <span className="sport">{"Track"}</span>
          <span className="name">
            {"Athlete"}
            <br />
            {"name"}
          </span>
          <span className="d">{"400 m. Ahmedabad."}</span>
        </a>
        {' '}
        <a className="card" href="#athletes">
          <img src="/assets/ath-combat.webp" alt="" loading="lazy" />
          <span className="num">{"04"}</span>
          <span className="sport">{"MMA"}</span>
          <span className="name">
            {"Athlete"}
            <br />
            {"name"}
          </span>
          <span className="d">{"Featherweight. Ahmedabad."}</span>
        </a>
        {' '}
        <a className="card" href="#athletes">
          <img src="/assets/ath-court.webp" alt="" loading="lazy" />
          <span className="num">{"05"}</span>
          <span className="sport">{"Basketball"}</span>
          <span className="name">
            {"Athlete"}
            <br />
            {"name"}
          </span>
          <span className="d">{"Point guard. Ahmedabad."}</span>
        </a>
        {' '}
        <a className="card join" href="https://thetransformperformance.com/contact-us">
          <span className="num">{"06"}</span>
          <div>
            <span className="big">{"You?"}</span>
            <p>{"Train seriously? We're building the roster season by season."}</p>
          </div>
          <span className="btn">{"Apply to the program"}</span>
        </a>
      </div>
      <div className="wrap">
        <div className="strip">
          <span>
            <b>{"Program"}</b>
            {" runs season by season"}
          </span>
          <span>
            <b>{"Sports"}</b>
            {" Track, strength, MMA, basketball"}
          </span>
          <span>
            <b>{"Follow"}</b>
            {" @drink_transform"}
          </span>
        </div>
      </div>
    </section>
  );
}
