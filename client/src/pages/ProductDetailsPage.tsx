import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api } from "../api/client.ts";
import { formatPrice } from "../api/client.ts";
import { useAsync } from "../hooks/useAsync.ts";
import { useCart } from "../hooks/state.ts";
import { ProductGrid } from "../components/product/ProductGrid.tsx";
import { QuantitySelector } from "../components/ui/QuantitySelector.tsx";
import { Button } from "../components/ui/Button.tsx";
import {
  ErrorState,
  SimpleSkeleton,
  StateBox,
} from "../components/ui/States.tsx";
import { WatchMark } from "../components/layout/icons.tsx";
import { useToast } from "../components/ui/Toast.tsx";

export function ProductDetailsPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const cart = useCart();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);

  const product = useAsync(() => api.getProduct(slug), [slug]);
  const related = useAsync(
    () =>
      product.data && product.data.category?.slug
        ? api.listProducts({ category: product.data.category.slug })
        : Promise.resolve([]),
    [product.data],
  );

  useEffect(() => {
    setQuantity(1);
  }, [slug]);

  if (product.loading) {
    return (
      <div className="container section">
        <SimpleSkeleton count={3} />
      </div>
    );
  }

  if (product.error) {
    return (
      <div className="container section">
        <ErrorState message={product.error} onRetry={product.reload} />
      </div>
    );
  }

  if (!product.data) {
    return (
      <div className="container section">
        <StateBox
          title="Watch not found"
          message="This timepiece may no longer be available."
          action={
            <Link to="/products" className="btn btn-outline">
              Back to collection
            </Link>
          }
        />
      </div>
    );
  }

  const p = product.data;
  const soldOut = p.stock === 0;

  const addToCart = () => {
    cart.add({
      productId: p.id,
      snapshot: {
        name: p.name,
        slug: p.slug,
        price: p.price,
        sku: p.sku,
        stock: p.stock,
        imageUrl: p.imageUrl,
        category: { name: p.category.name, slug: p.category.slug },
      },
      quantity,
    });
    toast.push(`${p.name} added to cart`);
  };

  const buyNow = () => {
    addToCart();
    navigate("/checkout");
  };

  return (
    <div className="container section-tight">
      <nav
        aria-label="Breadcrumb"
        style={{
          marginBottom: "1.6rem",
          fontSize: "0.85rem",
          color: "var(--muted)",
        }}
      >
        <Link to="/products" style={{ textDecoration: "underline" }}>
          Collection
        </Link>
        {" / "}
        <Link
          to={`/products?category=${p.category.slug}`}
          style={{ textDecoration: "underline" }}
        >
          {p.category.name}
        </Link>
        {" / "}
        <span>{p.name}</span>
      </nav>
      <article className="product-detail">
        <div className="product-detail-img">
          {p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : <WatchMark />}
        </div>

        <div className="product-detail-info">
          <div>
            <span className="product-detail-cat">{p.category.name}</span>
            <h1 className="product-detail-title">{p.name}</h1>
          </div>
          <p className="product-detail-price">{formatPrice(p.price)}</p>

          {soldOut ? (
            <p className="product-stock">Sold out</p>
          ) : p.stock <= 5 ? (
            <p className="product-stock low">Only {p.stock} left in stock</p>
          ) : (
            <p className="product-stock ok">In stock</p>
          )}

          {p.description ? (
            <p className="product-detail-desc">{p.description}</p>
          ) : null}

          {!soldOut ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <QuantitySelector
                  value={quantity}
                  max={p.stock}
                  onChange={setQuantity}
                />
                <Button onClick={addToCart}>Add to Cart</Button>
                <Button variant="gold" onClick={buyNow}>
                  Buy Now
                </Button>
              </div>
              <div className="product-meta" style={{ marginTop: "0.6rem" }}>
                <span>SKU: {p.sku}</span>
                <span>Free shipping on orders over $500</span>
              </div>
            </>
          ) : (
            <Button disabled>Sold out</Button>
          )}
        </div>
      </article>

      {related.data && related.data.length > 1 ? (
        <section className="section" aria-labelledby="related-heading">
          <span className="eyebrow">Continue Exploring</span>
          <h2
            id="related-heading"
            style={{ fontSize: "1.8rem", marginTop: "0.3rem" }}
          >
            More from {p.category.name}
          </h2>
          <div style={{ marginTop: "1.4rem" }}>
            <ProductGrid
              products={related.data.filter((r) => r.id !== p.id).slice(0, 4)}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
