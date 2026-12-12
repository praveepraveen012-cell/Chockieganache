import React from 'react';
import CategoryListingLayout from '../components/CategoryListingLayout';

export default function Brownies() {
  return (
    <CategoryListingLayout
      eyebrow="Freshly Baked"
      title="Fudgy Brownies"
      subtitle="Dense, rich homemade chocolate brownies topped with roasted nuts and hygienically sealed for gifting."
      initialCategory="brownies"
    />
  );
}
