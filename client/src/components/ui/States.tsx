import type { ReactNode } from 'react';
import { Button } from './Button.tsx';

/** Skeleton card shown while the product catalog loads. */
export function ProductCardSkeleton() {
  return (
    <div className="product-card skeleton">
      <div className="product-card-img" />
      <div className="product-card-body">
        <div className="skeleton-line" style={{ width: '50%' }} />
        <div className="skeleton-line" style={{ width: '80%' }} />
        <div className="skeleton-line" style={{ width: '30%' }} />
      </div>
    </div>
  );
}

export function SimpleSkeleton({ count = 1 }: { count?: number }) {
  return (
    <div className="product-grid" role="status" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

interface StateBoxProps {
  title: string;
  message?: string;
  action?: ReactNode;
}

export function StateBox({ title, message, action }: StateBoxProps) {
  return (
    <div className="state-box">
      <h3>{title}</h3>
      {message ? <p>{message}</p> : null}
      {action}
    </div>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Something went wrong.', onRetry }: ErrorStateProps) {
  return (
    <StateBox
      title="Unable to load"
      message={message}
      action={onRetry ? <Button variant="outline" onClick={onRetry}>Try again</Button> : undefined}
    />
  );
}