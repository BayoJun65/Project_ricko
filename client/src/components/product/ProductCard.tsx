import { Link } from "react-router";
import type { Product } from "../../types.ts";
import { WatchMark } from "../layout/icons.tsx";
import { Price } from "../ui/Price.tsx";

interface ProductCardProps {
  product: Product;
}

function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) return <span className="product-stock">Sold out</span>;
  if (stock <= 5)
    return <span className="product-stock low">Only {stock} left</span>;
  return <span className="product-stock ok">In stock</span>;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <Link
        to={`/products/${product.slug}`}
        aria-label={`View ${product.name}`}
        className="product-card-img"
      >
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <WatchMark className="placeholder" />
        )}
      </Link>
      <div className="product-card-body">
        <span className="product-card-cat">
          {product.category?.name ?? "Watch"}
        </span>
        <h3>
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <Price value={product.price} className="price" />
        <StockLabel stock={product.stock} />
      </div>
    </article>
  );
}
