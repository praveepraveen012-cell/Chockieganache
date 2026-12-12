import React from 'react';
import CategoryListingLayout from '../components/CategoryListingLayout';
import { products } from '../data/products';

const CAKE_SUBCATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'signature', label: 'Signature', filter: (p) => p.tag === 'Signature' },
  { id: 'bestseller', label: 'Bestseller', filter: (p) => p.tag === 'Bestseller' },
  { id: 'classic', label: 'Classic', filter: (p) => p.tag === 'Classic' },
  { id: 'celebration', label: 'Celebration', filter: (p) => p.tag === 'Celebration' },
  { id: 'party-special', label: 'Party Special', filter: (p) => p.tag === 'Party Special' },
  { id: 'custom-theme', label: 'Custom Theme', filter: (p) => p.tag === 'Custom Theme' }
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
