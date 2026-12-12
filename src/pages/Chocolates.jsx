import React from 'react';
import CategoryListingLayout from '../components/CategoryListingLayout';

export default function Chocolates() {
  return (
    <CategoryListingLayout
      eyebrow="Homemade Confectionery"
      title="Artisanal Chocolates"
      subtitle="Classic Plain, Milk Crunch, Fruit & Berry Infusions, and Bold Dark Nut Chocolates crafted with care."
      initialCategory="chocolates"
    />
  );
}
