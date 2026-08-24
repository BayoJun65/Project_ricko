import { Link } from 'react-router';
import { useCart } from '../hooks/state.ts';
import { CartItemRow } from '../components/cart/CartItemRow.tsx';
import { OrderSummary } from '../components/checkout/OrderSummary.tsx';
import { StateBox } from '../components/ui/States.tsx';

const FREE_SHIPPING_THRESHOLD = 50000;
const SHIPPING_RATE = 1200;

export function CartPage() {
  const cart = useCart();

  if (cart.items.length === 0) {
    return (
      <div className="container section">
        <StateBox
          title="Your cart is empty"
          message="Explore the collection and find a timepiece you'll wear for years."
          action={<Link to="/products" className="btn btn-primary">Shop Watches</Link>}
        />
      </div>
    );
  }

  const lines = cart.items.map((i) => ({
    key: i.productId,
    name: i.snapshot.name,
    price: i.snapshot.price,
    quantity: i.quantity,
  }));
  const shipping =
    cart.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATE;

  return (
    <div className="container section">
      <span className="eyebrow">Your Selection</span>
      <h1 style={{ fontSize: '2.2rem', margin: '0.3rem 0 1.6rem' }}>Cart</h1>

      <div className="cart-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {cart.items.map((item) => (
            <CartItemRow
              key={item.productId}
              item={item}
              onUpdate={(q) => cart.updateQuantity(item.productId, q)}
              onRemove={() => cart.remove(item.productId)}
            />
          ))}
          <Link to="/products" className="link-arrow">
            ← Continue shopping
          </Link>
        </div>

        <OrderSummary
          lines={lines}
          shipping={shipping}
          action={
            <Link to="/checkout" className="btn btn-primary btn-block">
              Proceed to Checkout
            </Link>
          }
        />
      </div>
    </div>
  );
}