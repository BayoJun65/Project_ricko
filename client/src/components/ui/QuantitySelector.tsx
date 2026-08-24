interface QuantitySelectorProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function QuantitySelector({
  value,
  min = 1,
  max,
  onChange,
  disabled,
}: QuantitySelectorProps) {
  const canDecrease = value > min;
  const canIncrease = max === undefined || value < max;

  return (
    <div className="quantity" aria-label="Quantity">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || !canDecrease}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        −
      </button>
      <span className="qty" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || !canIncrease}
        onClick={() => onChange(Math.min(max ?? value + 1, value + 1))}
      >
        +
      </button>
    </div>
  );
}