export default function PageHero({ kick, title, lead, img }) {
  return (
    <header className="phero">
      {img && <div className="phero-img" aria-hidden="true"><img src={img} alt="" /></div>}
      <div className="wrap">
        {kick && <span className="kick">{kick}</span>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </header>
  );
}
