import React from 'react';
import CategoryListingLayout from '../components/CategoryListingLayout';
import { products } from '../data/products';

const BROWNIE_SUBCATEGORIES = [
  { id: 'all', label: 'All Products' },
  {
    id: 'nut-brownies',
    label: 'Roasted Nut Brownies',
    filter: (p) => p.id === 'brownie-roasted-nut'
  },
  {
    id: 'gift-packs',
    label: 'Assorted & Gift Packs',
    filter: (p) => p.id === 'brownie-assorted-pack'
  }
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
