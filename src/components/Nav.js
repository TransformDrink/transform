import NavAuth from './NavAuth';

export default function Nav() {
  return (
    <>
    <div id="bar" aria-hidden="true" />
    <nav className="top sn" aria-label="Main">
      <a className="brand" href="/">
        <img alt="" src="/assets/logo.png" />
        {"TRANSFORM"}
      </a>
      <div className="pill">
        <a href="/about">{"Why Transform"}</a>
        <a href="/#formula">{"Formula"}</a>
        <a href="/#philosophy">{"Philosophy"}</a>
        <a href="/#athletes">{"Athletes"}</a>
        <a href="/faq">{"FAQ"}</a>
        <a href="/contact">{"Contact"}</a>
      </div>
      <div className="right">
        <NavAuth className="navauth" />
        <a className="btn w" href="/#buy">{"Buy Transform"}</a>
        <button className="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu">
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
    <div id="menu" className="sn" aria-label="Menu">
      <a href="/about">{"Why Transform"}</a>
      <a href="/#formula">{"Formula"}</a>
      <a href="/#philosophy">{"Philosophy"}</a>
      <a href="/#athletes">{"Athletes"}</a>
      <a href="/faq">{"FAQ"}</a>
        <a href="/contact">{"Contact"}</a>
      <NavAuth className="" />
      <a className="btn w" href="/#buy">{"Buy Transform"}</a>
    </div>
    </>
  );
}