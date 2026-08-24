interface IconProps {
  size?: number;
  className?: string;
}

export function CartIcon({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={className}>
      <path d="M6 7h13l-1.2 7.2a2 2 0 0 1-2 1.8H8.6a2 2 0 0 1-2-1.6L5 4H3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="16" cy="20" r="1.4" />
    </svg>
  );
}

export function SearchIcon({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" strokeLinecap="round" />
    </svg>
  );
}

export function UserIcon({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3.2 4.4-5 8-5s6.5 1.8 8 5" strokeLinecap="round" />
    </svg>
  );
}

export function MenuIcon({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={className}>
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  );
}

/** Tasteful watch mark used as a product placeholder until photography exists. */
export function WatchMark({ className }: IconProps) {
  return (
    <svg viewBox="0 0 120 160" className={className} aria-hidden="true">
      <circle cx="60" cy="66" r="40" fill="none" stroke="#0b1220" strokeWidth="2.5" />
      <circle cx="60" cy="66" r="32" fill="none" stroke="#c6a15b" strokeWidth="1.5" />
      <circle cx="60" cy="66" r="28" fill="none" stroke="#0b1220" strokeWidth="0.8" />
      <path d="M60 46v10M60 76v10M46 66h10M76 66h10" stroke="#0b1220" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M60 60v6l6 3" fill="none" stroke="#0b1220" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M46 112h28l-4 6H50l-4-6Z" fill="none" stroke="#0b1220" strokeWidth="2" />
      <path d="M50 112V96h20v16" fill="none" stroke="#0b1220" strokeWidth="2" />
      <path d="M44 134h32" stroke="#c6a15b" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M48 144h24" stroke="#0b1220" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}