import { Link } from 'react-router';
import type { Category } from '../../types.ts';

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const count = category._count?.products ?? category.products?.length ?? 0;

  return (
    <Link to={`/products?category=${category.slug}`} className="category-card">
      <h3>{category.name}</h3>
      <p>{category.description ?? 'Explore the collection.'}</p>
      <span className="link-arrow">
        {count > 0 ? `${count} piece${count > 1 ? 's' : ''}` : 'Shop'} →
      </span>
    </Link>
  );
}