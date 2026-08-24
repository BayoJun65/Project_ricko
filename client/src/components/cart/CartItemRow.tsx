import type { CartItem } from "../../types.ts";
import { formatPrice } from "../../api/client.ts";
import { QuantitySelector } from "../ui/QuantitySelector.tsx";
import { Link } from "react-router";
import { WatchMark } from "../layout/icons.tsx";

interface CartItemRowProps {
  item: CartItem;
  onUpdate: (quantity: number) => void;
  onRemove: () => void;
}

export function CartItemRow({ item, onUpdate, onRemove }: CartItemRowProps) {
  const { snapshot } = item;
  const subtotal = snapshot.price * item.quantity;

  return (
    <div className="cart-item">
      <Link
        to={`/products/${snapshot.slug}`}
        className="thumb"
        aria-label={snapshot.name}
      >
        {snapshot.imageUrl ? (
          <img src={snapshot.imageUrl} alt={snapshot.name} />
        ) : (
          <WatchMark />
        )}
      </Link>
      <div>
        <Link to={`/products/${snapshot.slug}`} className="name">
          {snapshot.name}
        </Link>
        <p className="unit">
          {formatPrice(snapshot.price)} · {snapshot.category.name}
        </p>
        <QuantitySelector
          value={item.quantity}
          max={snapshot.stock}
          onChange={onUpdate}
        />
      </div>
      <div
        style={{
          textAlign: "right",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "0.4rem",
        }}
      >
        <span className="subtotal">{formatPrice(subtotal)}</span>
        <button type="button" className="remove" onClick={onRemove}>
          Remove
        </button>
      </div>
    </div>
  );
}
