import React from 'react';
import { useSearchParams } from 'react-router-dom';
import CategoryListingLayout from '../components/CategoryListingLayout';

export default function Chocolates() {
  const [searchParams] = useSearchParams();
  const initial = searchParams.get('sub') === 'fudges' ? 'fudges' : 'chocolates';

  return (
    <CategoryListingLayout
      eyebrow="Homemade Confectionery"
      title="Artisanal Chocolates & Fudges"
      subtitle="Classic Plain, Milk Crunch, Fruit & Berry Infusions, Bold Dark Nut Chocolates, and Homemade Fudges."
      initialCategory={initial}
    />
  );
}
