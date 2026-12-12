import React from 'react';
import { useSearchParams } from 'react-router-dom';
import CategoryListingLayout from '../components/CategoryListingLayout';
import { products } from '../data/products';

const CHOCOLATE_SUBCATEGORIES = [
  { id: 'all', label: 'All Products' },
  {
    id: 'plain',
    label: 'Plain Chocolates',
    filter: (p) => p.categoryLabel === 'Plain Chocolate Products'
  },
  {
    id: 'milk-crunch',
    label: 'Milk & Crunch Chocolates',
    filter: (p) => p.categoryLabel === 'Milk Chocolate Products'
  },
  {
    id: 'fruit-berry',
    label: 'Fruit & Berry Chocolates',
    filter: (p) => p.categoryLabel === 'Fruit & Berry Chocolates'
  },
  {
    id: 'dark',
    label: 'Dark Chocolates',
    filter: (p) => p.categoryLabel === 'Dark Chocolates'
  },
  {
    id: 'fudges',
    label: 'Chocolate Fudges',
    filter: (p) => p.category === 'fudges'
  }
];

export default function Chocolates() {
  const [searchParams] = useSearchParams();
  const initialSub = searchParams.get('sub') || 'all';
  const items = products.filter((p) => p.category === 'chocolates' || p.category === 'fudges');

  return (
    <CategoryListingLayout
      eyebrow="Homemade Confectionery"
      title="Artisanal Chocolates & Fudges"
      subtitle="Classic Plain, Milk Crunch, Fruit & Berry Infusions, Bold Dark Nut Chocolates, and Homemade Fudges."
      items={items}
      subcategories={CHOCOLATE_SUBCATEGORIES}
      initialSub={initialSub}
    />
  );
}
