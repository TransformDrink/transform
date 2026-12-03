'use client';

export default function Footer() {
  return (
    <footer id="site-footer">
      <div className="ghost" aria-hidden="true">{"TRANSFORM"}</div>
      <div className="wrap">
        <div className="meta">
          <span>{"Transform Performance Energy"}</span>
          <span>
            {"Ahmedabad, India · "}
            <time id="ftime">{"--:--"}</time>
            {" IST"}
          </span>
          <span>{"23.02° N, 72.57° E"}</span>
        </div>
      </div>
      <div className="wrap mid">
        <span className="kick">{"Transform Performance Energy"}</span>
        {' '}
        <img className="flogo" src="/assets/logo.png" alt="" />
        <h2 className="rv">
          <span className="ln">
            <em>{"For the work."}</em>
          </span>
          <span className="ln">
            <em className="soft">{"With intention."}</em>
          </span>
        </h2>
        <form className="sub" onSubmit={(e) => { e.preventDefault(); e.currentTarget.querySelector('button').textContent = 'Subscribed'; }}>
          <input type="email" placeholder="Email for launch updates" autoComplete="email" aria-label="Email" />
          <button type="submit">{"Subscribe"}</button>
        </form>
        <nav aria-label="Footer">
          <a href="#top">{"Home"}</a>
          <a href="#why">{"Why Transform"}</a>
          <a href="#formula">{"Formula"}</a>
          <a href="#athletes">{"Athletes"}</a>
          <a href="#faq">{"Good to know"}</a>
          <a href="#buy">{"Buy Transform"}</a>
        </nav>
        <div className="social">
          <a href="https://www.instagram.com/drink_transform/">{"Instagram"}</a>
          <a href="https://thetransformperformance.com/contact-us">{"Contact"}</a>
          <a href="#top" className="up">{"Back to top ↑"}</a>
        </div>
      </div>
      <div className="tick band" aria-hidden="true">
        <div className="t">
          <span>
            {"Transform"}
            <i />
          </span>
          <span>
            {"Built for athletes"}
            <i />
          </span>
          <span>
            {"Engineered for peak performance"}
            <i />
          </span>
          <span>
            {"Citrus Blue"}
            <i />
          </span>
          <span>
            {"Transform"}
            <i />
          </span>
          <span>
            {"Built for athletes"}
            <i />
          </span>
          <span>
            {"Engineered for peak performance"}
            <i />
          </span>
          <span>
            {"Citrus Blue"}
            <i />
          </span>
          <span>
            {"Transform"}
            <i />
          </span>
          <span>
            {"Built for athletes"}
            <i />
          </span>
          <span>
            {"Engineered for peak performance"}
            <i />
          </span>
          <span>
            {"Citrus Blue"}
            <i />
          </span>
        </div>
      </div>
      <div className="wrap">
        <div className="fine">
          <span>{"© 2026 Transform Performance Energy"}</span>
          <span>{"Built for athletes. Engineered for peak performance."}</span>
          <span>
            <a href="#">{"Privacy"}</a>
            {" · "}
            <a href="#">{"Terms"}</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
