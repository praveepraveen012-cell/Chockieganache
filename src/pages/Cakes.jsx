import React from 'react';
import CategoryListingLayout from '../components/CategoryListingLayout';
import { products } from '../data/products';

const CAKE_SUBCATEGORIES = [
  { id: 'all', label: 'All Products' },
  {
    id: 'chocolate-cakes',
    label: 'Chocolate & Ganache Cakes',
    filter: (p) => ['cake-dark-ganache', 'cake-chocochip-truffle', 'cake-square-ganache'].includes(p.id)
  },
  {
    id: 'cream-fruit',
    label: 'Cream & Berry Cakes',
    filter: (p) => ['cake-white-forest', 'cake-red-velvet'].includes(p.id)
  },
  {
    id: 'custom-theme',
    label: 'Custom Theme Cakes',
    filter: (p) => p.id === 'cake-pink-doll'
  }
];

export default function Cakes() {
  const items = products.filter((p) => p.category === 'cakes');
  return (
    <CategoryListingLayout
      eyebrow="Patisserie & Celebrations"
      title="Signature Cakes"
      subtitle="Homemade ganache cakes, White Forest, Red Velvet, and custom celebration creations baked fresh to order."
      items={items}
      subcategories={CAKE_SUBCATEGORIES}
    />
  );
}
