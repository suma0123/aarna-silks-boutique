import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { GoldFloralDivider } from '../components/Ornaments.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { TrustSection } from '../components/TrustSection.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiRequest } from '../utils/api.js';

export function CatalogPage({ mode = 'all' }) {
  const { categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || 'all';
  const searchTerm = searchParams.get('search') || '';
  const sortOrder = searchParams.get('sort') || 'featured';
  const [localSearch, setLocalSearch] = useState(searchTerm);

  useEffect(() => {
    setLocalSearch(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (mode === 'new-arrivals') params.set('newArrivals', 'true');
    if (sortOrder && sortOrder !== 'featured') params.set('sort', sortOrder);

    apiRequest(`/api/products?${params.toString()}`)
      .then((data) => {
        if (mounted) setProducts(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error('Catalog load error:', err))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [selectedCategory, searchTerm, sortOrder, mode]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'featured') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  }

  function handleSearchForm(e) {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  }

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const pageTitle =
    mode === 'new-arrivals'
      ? 'New Arrivals'
      : activeCategoryObj
      ? activeCategoryObj.name
      : 'All Sarees';

  const pageSubtitle =
    mode === 'new-arrivals'
      ? 'Our latest handpicked silk, handloom cotton, bridal, and designer drapes'
      : activeCategoryObj?.description ||
        'Explore handcrafted Kanchipuram silks, heirloom cottons, bridal weaves, and designer drapes';

  return (
    <div className="animate-fade-slide-up">
      {/* Boutique Header Banner */}
      <section className="border-b border-[#E7D8C7] bg-[#FDF5EA] py-12 text-center sm:py-16">
        <div className="mx-auto max-w-4xl px-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#A66A27]">
            Aarna Silks Boutique
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#26180F] sm:text-5xl">
            {pageTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#6E5644] sm:text-base">
            {pageSubtitle}
          </p>
          <GoldFloralDivider className="mt-4" />
        </div>
      </section>

      {/* Filters & Toolbar */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateParam('category', 'all')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#72001F] text-[#FFF8EF]'
                  : 'border border-[#E7D8C7] bg-[#FFF8EF] text-[#26180F] hover:border-[#A66A27]'
              }`}
            >
              All Sarees
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('category', cat.slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                  selectedCategory === cat.slug
                    ? 'bg-[#72001F] text-[#FFF8EF]'
                    : 'border border-[#E7D8C7] bg-[#FFF8EF] text-[#26180F] hover:border-[#A66A27]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearchForm} className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A66A27]" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter by fabric or weave..."
                className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] py-2 pl-9 pr-8 text-xs text-[#26180F] focus:border-[#A66A27] focus:outline-none sm:text-sm"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    updateParam('search', '');
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E7968] hover:text-[#72001F]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#A66A27]" />
              <select
                value={sortOrder}
                onChange={(e) => updateParam('sort', e.target.value)}
                aria-label="Sort sarees"
                className="rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3 py-2 text-xs font-medium text-[#26180F] focus:border-[#A66A27] focus:outline-none sm:text-sm"
              >
                <option value="featured">Curated Featured</option>
                <option value="newest">Latest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-xl border border-[#E7D8C7] bg-[#F4E9DA]"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] px-6 py-16 text-center">
            <h3 className="font-serif text-2xl text-[#26180F]">No matching sarees found</h3>
            <p className="mt-2 text-sm text-[#6E5644]">
              Try clearing your filter or browsing another handloom category.
            </p>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="mt-6 rounded-lg bg-[#72001F] px-6 py-2.5 text-xs font-medium uppercase tracking-widest text-[#FFF8EF]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <TrustSection />
    </div>
  );
}
