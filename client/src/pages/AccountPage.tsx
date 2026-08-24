import { Link } from 'react-router';
import { api, formatPrice } from '../api/client.ts';
import type { Order } from '../types.ts';
import { useAsync } from '../hooks/useAsync.ts';
import { useAuth } from '../hooks/state.ts';
import { Button } from '../components/ui/Button.tsx';
import { ErrorState, StateBox } from '../components/ui/States.tsx';
import { useToast } from '../components/ui/Toast.tsx';

function statusLabel(status: Order['status']): string {
  switch (status) {
    case 'PAID':
      return 'Paid';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return 'Pending';
  }
}

export function AccountPage() {
  const auth = useAuth();
  const toast = useToast();
  const orders = useAsync(() => api.listOrders(), [auth.isAuthenticated]);

  if (!auth.isAuthenticated) {
    return (
      <div className="container section">
        <StateBox
          title="Sign in required"
          message="Please sign in to view your account."
          action={<Link to="/login" className="btn btn-primary">Sign in</Link>}
        />
      </div>
    );
  }

  const user = auth.user;

  return (
    <div className="container section">
      <span className="eyebrow">Your Account</span>
      <h1 style={{ fontSize: '2.2rem', margin: '0.3rem 0 1.6rem' }}>
        Hello{user?.name ? `, ${user.name}` : ''}
      </h1>

      <div className="account-grid">
        <section className="account-card">
          <h2 style={{ fontFamily: 'var(--serif)', marginTop: 0 }}>Customer information</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', color: 'var(--muted)' }}>
            <span>
              <strong style={{ color: 'var(--text)' }}>Name:</strong> {user?.name}
            </span>
            <span>
              <strong style={{ color: 'var(--text)' }}>Email:</strong> {user?.email}
            </span>
            <span>
              <strong style={{ color: 'var(--text)' }}>Role:</strong> {user?.role}
            </span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
            Additional account settings will arrive with a future backend release.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              auth.logout();
              toast.push('Signed out');
            }}
          >
            Log out
          </Button>
        </section>

        <section className="account-card">
          <h2 style={{ fontFamily: 'var(--serif)', marginTop: 0 }}>Order history</h2>
          {orders.loading ? (
            <p style={{ color: 'var(--muted)' }}>Loading your orders…</p>
          ) : orders.error ? (
            <ErrorState message={orders.error} onRetry={orders.reload} />
          ) : !orders.data || orders.data.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>
              No orders yet.{' '}
              <Link to="/products" style={{ textDecoration: 'underline' }}>
                Browse the collection
              </Link>
              .
            </p>
          ) : (
            <div>
              {orders.data.map((order) => (
                <div key={order.id} className="order-row">
                  <div>
                    <span className="order-id">
                      #{order.id.slice(-8).toUpperCase()} ·{' '}
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                    <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                      {order.items.reduce((n, i) => n + i.quantity, 0)} item(s)
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <span className="badge">{statusLabel(order.status)}</span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}