import { useState } from 'react';
import { Link, NavLink, useLocation, useSearchParams } from 'react-router';
import { useAuth, useCart } from '../../hooks/state.ts';
import { CartIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from './icons.tsx';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const { count } = useCart();
  const { pathname } = useLocation();
  const [params] = useSearchParams();

  const accountTarget = isAuthenticated ? '/account' : '/login';
  const onProducts = pathname === '/products';
  const hasCategory = Boolean(params.get('category'));

  // "Shop" is active on the plain catalog; "Categories" when a filter is applied.
  const shopActive = onProducts && !hasCategory;
  const categoriesActive = onProducts && hasCategory;

  const linkClasses = (active: boolean) => `nav-link ${active ? 'nav-link-active' : ''}`;

  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <button
            className="nav-burger"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <MenuIcon size={22} />
          </button>

          <Link to="/" className="nav-brand">
            RICKO&nbsp;WATCH
          </Link>

          <nav className="nav-desktop" aria-label="Primary">
            <Link to="/products" className={linkClasses(shopActive)}>
              Shop
            </Link>
            <Link to="/products?category=luxury" className={linkClasses(categoriesActive)}>
              Categories
            </Link>
            <NavLink to="/" end className={({ isActive }) => linkClasses(isActive)}>
              About
            </NavLink>
          </nav>

          <div className="nav-actions">
            <Link
              to="/products"
              className="nav-action-link"
              aria-label="Search watches"
              title="Search"
            >
              <SearchIcon />
            </Link>
            <Link to={accountTarget} className="nav-action-link" aria-label="Account" title="Account">
              <UserIcon />
            </Link>
            <Link to="/cart" className="nav-action-link" aria-label="Cart" title="Cart">
              <CartIcon />
              {count > 0 ? <span className="nav-cart-count">{count}</span> : null}
            </Link>
          </div>
        </div>
      </header>

      {open ? (
        <div className="drawer-overlay" onClick={() => setOpen(false)}>
          <div
            className="drawer-panel drawer-open"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="drawer-close" aria-label="Close menu" onClick={() => setOpen(false)}>
              <CloseIcon size={24} />
            </button>
            <nav aria-label="Mobile">
              <Link to="/products" className={linkClasses(shopActive)} onClick={() => setOpen(false)}>
                Shop
              </Link>
              <Link
                to="/products?category=luxury"
                className={linkClasses(categoriesActive)}
                onClick={() => setOpen(false)}
              >
                Categories
              </Link>
              <NavLink to="/" end className={({ isActive }) => `drawer-link ${isActive ? 'drawer-link-active' : ''}`} onClick={() => setOpen(false)}>
                About
              </NavLink>
            </nav>
            <hr style={{ border: '1px solid rgba(255,255,255,0.15)', margin: '1.5rem 0' }} />
            <NavLink to="/cart" className="drawer-link" onClick={() => setOpen(false)}>
              Cart
            </NavLink>
            <NavLink to={accountTarget} className="drawer-link" onClick={() => setOpen(false)}>
              {isAuthenticated ? 'Account' : 'Sign in'}
            </NavLink>
          </div>
        </div>
      ) : null}
    </>
  );
}