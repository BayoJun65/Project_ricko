import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../api/client.ts';
import { useAsync } from '../hooks/useAsync.ts';
import { useCategories } from '../hooks/catalog.ts';
import type { Product } from '../types.ts';
import { ProductGrid } from '../components/product/ProductGrid.tsx';
import { ErrorState, SimpleSkeleton, StateBox } from '../components/ui/States.tsx';
import { SearchIcon } from '../components/layout/icons.tsx';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

function sortProducts(products: Product[], sort: SortKey): Product[] {
  const copy = [...products];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return copy;
  }
}

export function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const search = params.get('search') ?? '';
  const sort = (params.get('sort') as SortKey) || 'featured';

  const [searchInput, setSearchInput] = useState(search);
  const { data: categories } = useCategories();

  // Debounce the search box into the URL `search` param.
  useEffect(() => {
    const t = window.setTimeout(() => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (searchInput.trim()) next.set('search', searchInput.trim());
          else next.delete('search');
          return next;
        },
        { replace: true },
      );
    }, 350);
    return () => window.clearTimeout(t);
  }, [searchInput, setParams]);

  const products = useAsync(
    () => api.listProducts({ category: category || undefined, q: search || undefined }),
    [category, search],
  );

  const sorted = useMemo(() => sortProducts(products.data ?? [], sort), [products.data, sort]);

  const updateCategory = (slug: string) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (slug) next.set('category', slug);
      else next.delete('category');
      return next;
    });
  };

  const updateSort = (value: SortKey) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === 'featured') next.delete('sort');
      else next.set('sort', value);
      return next;
    });
  };

  const hasActiveFilters = Boolean(category || search);

  return (
    <div className="container section">
      <span className="eyebrow">Collection</span>
      <h1 style={{ fontSize: '2.2rem', margin: '0.3rem 0 0.5rem' }}>Shop Watches</h1>
      <p style={{ color: 'var(--muted)', maxWidth: '48ch', marginTop: 0 }}>
        {search
          ? `Results for “${search}”${category ? ` in ${category}` : ''}`
          : category
            ? `Showing ${category}`
            : 'Every timepiece, one considered collection.'}
      </p>

      <div className="toolbar">
        <div className="toolbar-search">
          <label className="sr-only" htmlFor="product-search">
            Search watches
          </label>
          <input
            id="product-search"
            className="input"
            type="search"
            placeholder="Search watches..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search watches"
            style={{ paddingLeft: '2.4rem' }}
          />
          <SearchIcon size={18} className="" />
        </div>

        <div className="pill-row">
          <button
            type="button"
            className={`pill ${category === '' ? 'pill-active' : ''}`}
            onClick={() => updateCategory('')}
          >
            All
          </button>
          {(categories ?? []).map((c) => (
            <button
              key={c.slug}
              type="button"
              className={`pill ${category === c.slug ? 'pill-active' : ''}`}
              onClick={() => updateCategory(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div>
          <label className="sr-only" htmlFor="sort">
            Sort by
          </label>
          <select
            id="sort"
            className="select"
            value={sort}
            onChange={(e) => updateSort(e.target.value as SortKey)}
            style={{ maxWidth: 200 }}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {products.loading ? (
        <SimpleSkeleton count={6} />
      ) : products.error ? (
        <ErrorState message={products.error} onRetry={products.reload} />
      ) : sorted.length === 0 ? (
        <StateBox
          title="No watches found"
          message={`No timepieces match${search ? ` “${search}”` : ''}${category ? ` in ${category}` : ''}. Try adjusting your search or filters.`}
          action={
            hasActiveFilters ? (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setSearchInput('');
                  setParams({});
                }}
              >
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <ProductGrid products={sorted} />
      )}
    </div>
  );
}