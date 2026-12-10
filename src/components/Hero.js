export default function Hero() {
  return (
    <section id="hero">
      <div className="heroph" aria-hidden="true">
        <video
          src="/video/hero.mp4"
          poster="/video/hero-poster.webp"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      </div>
      <div className="wrap">
        <div className="grid">
          <h1 className="rv">
            <span className="ln">
              <em>{"Built for"}</em>
            </span>
            <span className="ln">
              <em>{"the work"}</em>
            </span>
            <small>{"Performance energy for athletes who train with intent"}</small>
          </h1>
        </div>
        <div className="grid bottom">
          <div className="side">
            <p>{"A ready-to-drink performance energy drink. 100 mg caffeine, 100 mg L-Theanine, zero sugar. Made for the moment you get ready, focus on your session and begin the work."}</p>
            <div className="ctas">
              <a className="btn lg" href="/product">{"Shop packs"}</a>
              <a className="btn lg ghost" href="#formula">{"What's in your can"}</a>
            </div>
          </div>
          <div className="meta">
            <span>{"330 ml can"}</span>
            <span>{"Citrus Blue"}</span>
            <span>{"Zero sugar"}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
