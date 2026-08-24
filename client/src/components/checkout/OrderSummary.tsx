import type { ReactNode } from 'react';
import { formatPrice } from '../../api/client.ts';

export interface SummaryLine {
  key: string;
  name: string;
  price: number;
  quantity: number;
}

interface OrderSummaryProps {
  lines: SummaryLine[];
  shipping?: number | null; // null = computed below
  freeShippingThreshold?: number;
  shippingRate?: number;
  action?: ReactNode;
}

export function OrderSummary({
  lines,
  shipping,
  freeShippingThreshold = 50000,
  shippingRate = 1200,
  action,
}: OrderSummaryProps) {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const computedShipping =
    shipping === null ? (subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : shippingRate) : shipping;
  const total = subtotal + (computedShipping ?? 0);

  return (
    <aside className="order-summary">
      <h2>Order summary</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '1rem' }}>
        {lines.map((line) => (
          <div key={line.key} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '0.9rem' }}>
            <span>
              {line.name}
              <span style={{ color: 'var(--muted)' }}> × {line.quantity}</span>
            </span>
            <span>{formatPrice(line.price * line.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="summary-row">
        <span>Subtotal</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className="summary-row">
        <span>Shipping</span>
        <span>{computedShipping === 0 ? 'Free' : formatPrice(computedShipping ?? 0)}</span>
      </div>
      <div className="summary-row total">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
      {action ? <div style={{ marginTop: '1rem' }}>{action}</div> : null}
    </aside>
  );
}