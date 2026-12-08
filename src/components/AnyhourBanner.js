export default function AnyhourBanner() {
  return (
    <section className="banner right" id="anyhour" aria-label="Train with intent">
      <div className="ph">
        <img src="/assets/ban-court.webp" alt="" loading="lazy" />
      </div>
      <div className="wrap">
        <div className="grid">
          <div className="tag">
            <span>{"Any hour"}</span>
            <span>{"Any surface"}</span>
          </div>
          <div className="side">
            <p>{"Early sessions, late sessions, the ones squeezed between everything else. The formula doesn't change. Neither should your focus."}</p>
          </div>
          <h2 className="rv">{"Train with intent"}</h2>
        </div>
      </div>
    </section>
  );
}
