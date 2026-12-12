import React from 'react';
import CategoryListingLayout from '../components/CategoryListingLayout';
import { products } from '../data/products';

const BROWNIE_SUBCATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'freshly-baked', label: 'Freshly Baked', filter: (p) => p.tag === 'Freshly Baked' },
  { id: 'gifting', label: 'Gifting', filter: (p) => p.tag === 'Gifting' }
];

export default function Brownies() {
  const items = products.filter((p) => p.category === 'brownies');
  return (
    <CategoryListingLayout
      eyebrow="Freshly Baked"
      title="Fudgy Brownies"
      subtitle="Dense, rich homemade chocolate brownies topped with roasted nuts and hygienically sealed for gifting."
      items={items}
      subcategories={BROWNIE_SUBCATEGORIES}
    />
  );
}
