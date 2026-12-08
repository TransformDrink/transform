export default function SessionBanner() {
  return (
    <section className="banner" id="session" aria-label="Built for the session">
      <div className="ph">
        <img src="/assets/ban-turf.webp" alt="" loading="lazy" />
      </div>
      <div className="wrap">
        <div className="grid">
          <div className="tag">
            <span>{"The session"}</span>
            <span>{"Before you step in"}</span>
          </div>
          <h2 className="rv">{"Built for the work before the win"}</h2>
          <div className="side">
            <p>{"The hour nobody films. Transform is made for that one: open a cold can, settle in, and give the session your full attention."}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
