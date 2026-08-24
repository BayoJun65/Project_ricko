import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Navbar } from './Navbar.tsx';
import { Footer } from './Footer.tsx';

export function Layout() {
  const { pathname } = useLocation();

  // Scroll to top on page change (ScrollRestoration requires a data router).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar />
      <main style={{ minHeight: '60vh' }}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}