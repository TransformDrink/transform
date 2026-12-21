import NavAuth from './NavAuth';
import CartLink from './CartLink';
import NavLinks from './NavLinks';

const LINKS = [
  ['/', 'Home'],
  ['/stores', 'Stores'],
  ['/distributors', 'Distributors'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

export default function Nav() {
  return (
    <>
    <div id="bar" aria-hidden="true" />
    <nav className="top sn v6" aria-label="Main">
      <div className="cap">
      <a className="brand" href="/">
        <img alt="" src="/assets/logo.png" />
        {"TRANSFORM"}
      </a>
      <NavLinks links={LINKS} className="links" />
      <div className="right">
        <NavAuth className="navauth" />
        <CartLink className="navcart" />
        <a className="btn w" href="/product">{"Buy now"}</a>
        <button className="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu">
          <span />
          <span />
          <span />
        </button>
      </div>
      </div>
    </nav>
    <div id="menu" className="sn" aria-label="Menu">
      <div className="menu-list">
        {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </div>
      <div>
        <div className="menu-meta">
          <NavAuth className="" />
          <a href="/cart">{"Cart"}</a>
        </div>
        <a className="btn w" href="/product">{"Buy now"}</a>
        <p className="menu-foot">{"Citrus Blue · 330 ml · Zero sugar"}</p>
      </div>
    </div>
    </>
  );
}
