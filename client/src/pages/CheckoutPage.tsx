import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { api, ApiError } from '../api/client.ts';
import type { Order } from '../types.ts';
import { useAuth, useCart } from '../hooks/state.ts';
import { OrderSummary } from '../components/checkout/OrderSummary.tsx';
import { FormField } from '../components/ui/FormField.tsx';
import { Button } from '../components/ui/Button.tsx';
import { StateBox } from '../components/ui/States.tsx';
import { useToast } from '../components/ui/Toast.tsx';

const FREE_SHIPPING_THRESHOLD = 50000;
const SHIPPING_RATE = 1200;

/**
 * PAYMENT INTEGRATION POINT
 * ------------------------
 * The backend currently exposes only `POST /api/orders` (no payment gateway).
 * When a payment provider is added, collect the payment method here and pass
 * the resulting reference through to the backend before creating the order.
 */
function PaymentSection() {
  return (
    <div className="checkout-section">
      <h3>Payment</h3>
      <div className="state-box" style={{ textAlign: 'left', padding: '1.2rem' }}>
        <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
          Online payment coming soon
        </strong>
        <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
          Your order will be placed as <em>Pending</em>. Our team will contact you to arrange
          payment on confirmation.
        </span>
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const auth = useAuth();
  const cart = useCart();
  const toast = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Customer / shipping form state. The backend order endpoint currently
  // accepts only line items; these fields are collected for when it does.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [country, setCountry] = useState('');
  const [postalCode, setPostalCode] = useState('');

  if (!auth.isAuthenticated) {
    return (
      <div className="container section">
        <StateBox
          title="Sign in to check out"
          message="You need an account to place an order."
          action={<Link to="/login" className="btn btn-primary">Sign in</Link>}
        />
      </div>
    );
  }

  if (cart.items.length === 0 && !placedOrder) {
    return (
      <div className="container section">
        <StateBox
          title="Nothing to check out"
          message="Your cart is empty."
          action={<Link to="/products" className="btn btn-primary">Shop Watches</Link>}
        />
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !email.trim() || !address.trim() || !city.trim()) {
      setFormError('Please complete your name, email, address and city.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.createOrder(
        cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      );
      cart.clear();
      setPlacedOrder(order);
      toast.push('Order submitted');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        toast.push('Session expired — please sign in again', 'error');
      } else {
        setFormError(err instanceof Error ? err.message : 'Unable to place your order.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <div className="container section">
        <StateBox
          title="Thank you — order received"
          message={`Order ${placedOrder.id} has been placed and is pending confirmation.`}
          action={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/account" className="btn btn-primary">View my orders</Link>
              <Link to="/products" className="btn btn-outline">Keep browsing</Link>
            </div>
          }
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
  const shipping = cart.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATE;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="container section">
        <span className="eyebrow">Checkout</span>
        <h1 style={{ fontSize: '2.2rem', margin: '0.3rem 0 1.6rem' }}>Complete your order</h1>

        <div className="checkout-grid">
          <div>
            <section className="checkout-section">
              <h3>Customer information</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <FormField label="Full name" id="co-name" autoComplete="name"
                  value={name} onChange={(e) => setName(e.target.value)} />
                <FormField label="Email" id="co-email" type="email" autoComplete="email"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
                <FormField label="Phone (optional)" id="co-phone" type="tel" autoComplete="tel"
                  value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </section>

            <section className="checkout-section">
              <h3>Shipping address</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <FormField label="Address" id="co-address" autoComplete="street-address"
                  value={address} onChange={(e) => setAddress(e.target.value)} />
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
                  <FormField label="City" id="co-city" value={city} onChange={(e) => setCity(e.target.value)} />
                  <FormField label="State / Region" id="co-state" value={stateRegion} onChange={(e) => setStateRegion(e.target.value)} />
                </div>
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
                  <FormField label="Country" id="co-country" value={country} onChange={(e) => setCountry(e.target.value)} />
                  <FormField label="Postal code" id="co-postal" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                </div>
              </div>
            </section>

            <PaymentSection />

            {formError ? <p className="form-error" role="alert">{formError}</p> : null}
          </div>

          <OrderSummary
            lines={lines}
            shipping={shipping}
            action={
              <Button type="submit" block disabled={submitting || cart.items.length === 0}>
                {submitting ? 'Placing order…' : 'Place order'}
              </Button>
            }
          />
        </div>
      </div>
    </form>
  );
}