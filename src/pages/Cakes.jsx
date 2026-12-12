import React from 'react';
import CategoryListingLayout from '../components/CategoryListingLayout';

export default function Cakes() {
  return (
    <CategoryListingLayout
      eyebrow="Patisserie & Celebrations"
      title="Signature Cakes"
      subtitle="Homemade ganache cakes, White Forest, Red Velvet, and custom celebration creations baked fresh to order."
      initialCategory="cakes"
    />
  );
}
