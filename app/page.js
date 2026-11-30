import { sql } from '@/lib/db';
import { egp } from '@/lib/config';
import BagArt from '@/components/BagArt';
import AddButton from '@/components/AddButton';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const products = await sql`select * from products where active order by id`;

  return (
    <main id="top">
      <div className="hero">
        <div className="wrap">
          <div>
            <h1>Bags with a little drama</h1>
            <p>Soft leathers, a hand-stitched monogram and room for everything you carry. Made for days that go somewhere.</p>
            <a className="btn" href="#collection">Shop the collection</a>
            <a className="link" href="#story">Our story</a>
          </div>
          <div className="arch">
            <svg className="bag" viewBox="0 0 240 240" role="img" aria-label="Berry box bag with gold clasp" style={{ '--c': '#9c4f73', '--m': '#ebc9d8' }}>
              <use href="#box" />
            </svg>
          </div>
        </div>
      </div>

      <section id="collection">
        <div className="wrap">
          <div className="head">
            <h2>The first drop</h2>
            <p>Each bag has our monogram stitched inside.</p>
          </div>
          <div className="grid">
            {products.map((p) => (
              <article className="card" key={p.id}>
                <div className="tile"><BagArt p={p} /></div>
                <div className="info"><h3>{p.name}</h3><span className="price">{egp(p.price)}</span></div>
                <p className="mat">{p.material}</p>
                <AddButton p={p} />
              </article>
            ))}
            {products.length === 0 && <p className="muted">New bags are on the way.</p>}
          </div>
        </div>
      </section>

      <section className="feature" id="story">
        <div className="wrap">
          <div className="tile">
            <svg viewBox="0 0 240 240" role="img" aria-label="Ivory bucket bag" style={{ '--c': '#f4ece6', '--m': '#c58fa9' }}>
              <use href="#bucket" />
            </svg>
          </div>
          <div>
            <h2>Made by hand, finished with care</h2>
            <ul className="details">
              <li><h3>Monogram stitched</h3><p>The DL monogram is embroidered inside every bag, in thread that matches the lining.</p></li>
              <li><h3>Pink box, always</h3><p>Each order arrives in a pink drawer box with ribbon handles, ready to give or keep.</p></li>
              <li><h3>Room for everything</h3><p>Deep pockets for your phone, keys and the journal you never leave behind.</p></li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
