import { formatPrice } from '../../api/client.ts';

interface PriceProps {
  value: number;
  className?: string;
}

/** Formats a minor-unit integer price as a currency string. */
export function Price({ value, className }: PriceProps) {
  return <span className={className}>{formatPrice(value)}</span>;
}