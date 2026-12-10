export default function Product() {
  return (
    <section id="product" aria-label="Citrus Blue">
      <div className="big" aria-hidden="true">{"CITRUS"}</div>
      <div className="wrap">
        <div className="grid">
          <h2>
            {"Citrus Blue"}
            <span>{"Cold, ready, 330 ml"}</span>
          </h2>
          <div className="side">
            <p>{"Bold citrus with a refreshing twist. One can, one session, nothing to mix. Zero sugar."}</p>
            <a className="btn lg" href="/product">{"Choose your pack"}</a>
          </div>
        </div>
      </div>
      <div className="canwrap" aria-hidden="true">
        <img src="/assets/can.webp" alt="" />
      </div>
    </section>
  );
}
