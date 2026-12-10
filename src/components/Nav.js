import NavAuth from './NavAuth';
import CartLink from './CartLink';
import NavLinks from './NavLinks';

const LINKS = [
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

export default function Nav() {
  return (
    <>
    <div id="bar" aria-hidden="true" />
    <nav className="top sn v4" aria-label="Main">
      <div className="left">
        <a className="brand" href="/">
          <img alt="" src="/assets/logo.png" />
          {"TRANSFORM"}
        </a>
        <NavLinks links={LINKS} className="links" />
      </div>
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
    </nav>
    <div id="menu" className="sn" aria-label="Menu">
      {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      <div className="menu-meta">
        <NavAuth className="" />
        <a href="/cart">{"Cart"}</a>
      </div>
      <a className="btn w" href="/product">{"Buy now"}</a>
    </div>
    </>
  );
}
