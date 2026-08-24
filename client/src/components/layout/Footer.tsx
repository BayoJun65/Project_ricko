import { Link } from 'react-router';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container" style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        <div>
          <h4>RICKO WATCH</h4>
          <p style={{ fontSize: '0.9rem', maxWidth: '26ch' }}>
            Time, Refined. Carefully selected timepieces for people who appreciate timeless design.
          </p>
        </div>
        <div>
          <h4>Shop</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <Link to="/products">All watches</Link>
            <Link to="/products?category=luxury">Luxury</Link>
            <Link to="/products?category=classic">Classic</Link>
            <Link to="/products?category=sport">Sport</Link>
            <Link to="/products?category=smart">Smart</Link>
          </div>
        </div>
        <div>
          <h4>Account</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <Link to="/account">Account</Link>
            <Link to="/cart">Cart</Link>
          </div>
        </div>
      </div>
      <div className="container" style={{ marginTop: '2rem', fontSize: '0.82rem', opacity: 0.6 }}>
        © {new Date().getFullYear()} Ricko Watch. All rights reserved.
      </div>
    </footer>
  );
}