/** Distributor Connect band on the home page: routes trade enquiries to /distributors and shoppers to /stores. */
export default function DistributorBand() {
  return (
    <section id="distribute" aria-labelledby="dist-h">
      <div className="wrap">
        <span className="k">{"Distributor Connect"}</span>
        <h2 id="dist-h" className="rv">{"Stock Transform in your city"}</h2>
        <p>{"Distributors, wholesalers, retail stores and gyms: tell us about your business and we'll come back with a pack sheet, pricing and next steps."}</p>
        <div className="ctas">
          <a className="btn lg w" href="/distributors">{"Become a distributor"}</a>
          <a className="btn lg ghost-light" href="/stores">{"Find a store"}</a>
        </div>
      </div>
    </section>
  );
}
