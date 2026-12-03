export default function Compare() {
  return (
    <section id="compare">
      <div className="wrap">
        <div className="grid">
          <div className="head">
            <h2 className="rv">{"What makes Transform different"}</h2>
            <p>{"Set against the two things athletes usually reach for: a typical energy drink, and a pre-workout powder."}</p>
          </div>
          <div className="note">{"Typical ranges for comparison only. Check each product's own label."}</div>
          <table>
            <thead>
              <tr>
                <th>{"Per serving"}</th>
                <th className="t">{"Transform"}</th>
                <th>{"Typical energy drink"}</th>
                <th>{"Pre-workout powder"}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{"Caffeine"}</th>
                <td className="t" data-l="Transform">
                  <b>{"100 mg"}</b>
                  <span>{"measured for a session"}</span>
                </td>
                <td data-l="Energy drink">{"150–200 mg"}</td>
                <td data-l="Pre-workout">{"200–300 mg"}</td>
              </tr>
              <tr>
                <th scope="row">{"Sugar"}</th>
                <td className="t" data-l="Transform">
                  <b>{"0 g"}</b>
                  <span>{"zero sugar"}</span>
                </td>
                <td data-l="Energy drink">{"25–40 g, or sweeteners"}</td>
                <td data-l="Pre-workout">{"Usually 0 g"}</td>
              </tr>
              <tr>
                <th scope="row">{"Performance ingredients"}</th>
                <td className="t" data-l="Transform">
                  <b>{"6, stated amounts"}</b>
                  <span>{"Beta-Alanine, L-Citrulline, L-Tyrosine, L-Theanine, Taurine, electrolytes"}</span>
                </td>
                <td data-l="Energy drink">{"Mostly caffeine and taurine"}</td>
                <td data-l="Pre-workout">{"Often in undisclosed blends"}</td>
              </tr>
              <tr>
                <th scope="row">{"Form"}</th>
                <td className="t" data-l="Transform">
                  <b>{"Ready to drink"}</b>
                  <span>{"330 ml can, chilled"}</span>
                </td>
                <td data-l="Energy drink">{"Ready to drink"}</td>
                <td data-l="Pre-workout">{"Scoop, shake, mix"}</td>
              </tr>
              <tr>
                <th scope="row">{"Built for"}</th>
                <td className="t" data-l="Transform">
                  <b>{"Training"}</b>
                  <span>{"focus and control through a session"}</span>
                </td>
                <td data-l="Energy drink">{"A quick lift, any time"}</td>
                <td data-l="Pre-workout">{"Intensity, often with tingles and a crash"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
