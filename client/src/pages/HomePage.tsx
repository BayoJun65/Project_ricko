import { Link } from 'react-router';
import { api } from '../api/client.ts';
import { useAsync } from '../hooks/useAsync.ts';
import { CategoryCard } from '../components/category/CategoryCard.tsx';
import { ProductGrid } from '../components/product/ProductGrid.tsx';
import { SimpleSkeleton } from '../components/ui/States.tsx';


export function HomePage() {
  const categories = useAsync(() => api.listCategories(), []);
  const products = useAsync(() => api.listProducts(), []);

  return (
    <>
      {/* Hero */}
      <section className="container hero" aria-label="Introduction">
        <div className="hero-copy">
          <span className="eyebrow">Est. MMXXVI</span>
          <h1 className="hero-title">
            Time,
            <br />
            Refined.
          </h1>
          <p className="hero-sub">
            Ricko Watch offers a carefully edited selection of timepieces for people who appreciate
            timeless design, considered materials, and honest craftsmanship.
          </p>
          <div className="hero-cta">
            <Link to="/products" className="btn btn-primary">
              Shop Watches
            </Link>
            <Link to="/products?category=luxury" className="btn btn-outline">
              Explore Luxury
            </Link>
          </div>
        </div>
        <div className="hero-figure">
                    <img src="/images/watches/hero.jpg" alt="Ricko Watch hero" className="hero-img" />
        </div>
      </section>

      {/* Featured categories */}
      <section className="container section" aria-labelledby="categories-heading">
        <span className="eyebrow">The Collection</span>
        <h2 id="categories-heading" style={{ fontSize: '2rem', marginTop: '0.4rem' }}>
          Browse by Category
        </h2>
        {categories.loading ? (
          <div className="category-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="category-card skeleton" style={{ minHeight: 180 }} />
            ))}
          </div>
        ) : categories.data && categories.data.length > 0 ? (
          <div className="category-grid" style={{ marginTop: '1.6rem' }}>
            {categories.data.slice(0, 4).map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </div>
        ) : null}
      </section>

      {/* Featured products */}
      <section className="container section" aria-labelledby="featured-heading">
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <span className="eyebrow">Selected</span>
            <h2 id="featured-heading" style={{ fontSize: '2rem', marginTop: '0.4rem' }}>
              Featured Timepieces
            </h2>
          </div>
          <Link to="/products" className="link-arrow">
            View all →
          </Link>
        </div>
        <div style={{ marginTop: '1.6rem' }}>
          {products.loading ? (
            <SimpleSkeleton count={4} />
          ) : products.data && products.data.length > 0 ? (
            <ProductGrid products={products.data.slice(0, 4)} />
          ) : null}
        </div>
      </section>

      {/* Brand band */}
      <section className="container" id="brand" aria-labelledby="brand-heading">
        <div className="brand-band">
          <div>
            <span className="eyebrow">The House</span>
            <h2 id="brand-heading">
              A study in restraint.
              <br />
              A celebration of precision.
            </h2>
          </div>
          <p>
            Every timepiece in our collection is chosen for the quiet confidence it brings — built to be
            worn daily and appreciated for years. No noise, no excess. Just well-made watches.
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container section" style={{ textAlign: 'center' }}>
        <span className="eyebrow">The Full Collection</span>
        <h2 style={{ fontSize: 'clamp(1.8rem,4vw,3rem)', margin: '0.6rem auto 1.6rem', maxWidth: '16ch' }}>
          Discover every timepiece in the collection
        </h2>
        <Link to="/products" className="btn btn-gold">
          Browse the Collection
        </Link>
      </section>
    </>
  );
}