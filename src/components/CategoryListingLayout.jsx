import React, { useState, useMemo, useEffect } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import ProductGrid from './ProductGrid';
import { products } from '../data/products';

const COMMON_CATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'cakes', label: 'Cakes' },
  { id: 'chocolates', label: 'Chocolates' },
  { id: 'brownies', label: 'Brownies' },
  { id: 'fudges', label: 'Chocolate Fudges' }
];

const CATALOG_CATEGORIES = products.filter((p) =>
  ['cakes', 'chocolates', 'brownies', 'fudges'].includes(p.category)
);

export default function CategoryListingLayout({
  eyebrow,
  title,
  subtitle,
  initialCategory = 'all'
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  const counts = useMemo(() => {
    const map = { all: CATALOG_CATEGORIES.length, cakes: 0, chocolates: 0, brownies: 0, fudges: 0 };
    for (const p of CATALOG_CATEGORIES) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    let list = CATALOG_CATEGORIES.slice();
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      );
    }
    if (sort === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'name-desc') {
      list.sort((a, b) => b.name.localeCompare(a.name));
    }
    return list;
  }, [selectedCategory, search, sort]);

  const handleSelect = (id) => {
    setSelectedCategory(id);
    setMobileFilterOpen(false);
  };

  const SidebarList = () => (
    <ul className="divide-y divide-choc-rich/10">
      {COMMON_CATEGORIES.map((cat) => {
        const active = selectedCategory === cat.id;
        return (
          <li key={cat.id}>
            <button
              type="button"
              onClick={() => handleSelect(cat.id)}
              className={`w-full flex items-center justify-between px-3.5 py-3 text-[15px] rounded-sm transition-all duration-200 ${
                active
                  ? 'bg-choc-dark text-choc-gold-light font-semibold shadow-xs'
                  : 'text-choc-dark hover:bg-choc-cream hover:text-choc-gold-dark'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-sm font-semibold ${
                  active
                    ? 'bg-choc-gold text-choc-dark font-bold'
                    : 'bg-choc-cream text-choc-dark border border-choc-gold/40'
                }`}
              >
                {counts[cat.id] ?? 0}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <section className="bg-berry-secondary text-choc-cream py-12 text-center border-b-2 border-choc-gold">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
            {eyebrow}
          </p>
          <h1 className="font-display text-[32px] sm:text-[44px] font-semibold text-choc-cream mb-2">
            {title}
          </h1>
          <p className="text-[15px] sm:text-[17px] text-choc-cream/85 max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>
      </section>

      <section className="py-12 bg-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
            {/* Desktop Left Category Sidebar */}
            <aside
              aria-label="Category Filter"
              className="hidden lg:block bg-choc-ivory border border-choc-rich/15 rounded-md p-5 sticky top-24"
            >
              <h2 className="font-display text-base font-semibold text-choc-dark uppercase tracking-wider mb-3 pb-2 border-b border-choc-rich/15">
                Categories
              </h2>
              <SidebarList />
            </aside>

            {/* Right Product Listing */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-choc-rich/15">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(true)}
                    className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-choc-dark text-choc-cream text-xs font-semibold uppercase tracking-wider"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-choc-gold-light" />
                    Filter Categories
                  </button>
                  <span className="text-[14px] text-choc-muted">
                    Showing <strong className="text-choc-dark">{filtered.length}</strong> products
                  </span>
                </div>

                <div className="flex flex-wrap gap-3 flex-1 sm:flex-initial justify-end">
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    aria-label="Search products"
                    className="w-full sm:w-56 px-3.5 py-2 text-[14px] rounded-sm border border-choc-rich/20 bg-white focus:outline-none focus:border-choc-gold-dark"
                  />
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    aria-label="Sort products"
                    className="px-3.5 py-2 text-[14px] rounded-sm border border-choc-rich/20 bg-white focus:outline-none focus:border-choc-gold-dark"
                  >
                    <option value="featured">Featured</option>
                    <option value="name-asc">Name: A–Z</option>
                    <option value="name-desc">Name: Z–A</option>
                  </select>
                </div>
              </div>

              <div key={selectedCategory} className="category-switch-fade">
                <ProductGrid items={filtered} columns={3} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Collapsible Category Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-choc-dark/60"
            onClick={() => setMobileFilterOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-choc-ivory h-full p-5 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-choc-rich/15">
              <h2 className="font-display text-lg font-semibold text-choc-dark">
                Filter Categories
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close Filter Drawer"
                className="p-1 text-choc-dark"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarList />
          </div>
        </div>
      )}
    </>
  );
}
