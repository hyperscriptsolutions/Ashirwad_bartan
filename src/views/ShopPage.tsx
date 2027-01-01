'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from '@/lib/router';
import { ChevronRight, Filter, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { MATERIALS, USAGE_TAGS } from '../data/categories';
import { BUSINESS_CONFIG } from '../config/business';
import { useStore } from '../context/StoreContext';
import { updatePageSEO } from '../utils/seo';
import { ProductCard } from '../components/ProductCard';

const PRICE_RANGES = [
  { id: 'all', label: 'Any Price', min: 0, max: Infinity },
  { id: 'under-1500', label: 'Under ₹1,500', min: 0, max: 1500 },
  { id: '1500-2500', label: '₹1,500 – ₹2,500', min: 1500, max: 2500 },
  { id: '2500-4000', label: '₹2,500 – ₹4,000', min: 2500, max: 4000 },
  { id: 'above-4000', label: '₹4,000 & above', min: 4000, max: Infinity },
];

export const ShopPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { wishlist, allProducts, allCategories, allBrands } = useStore();
  const filterDialogRef = useRef<HTMLDialogElement>(null);

  const activeCategory = useMemo(
    () => allCategories.find((c) => c.slug === slug),
    [allCategories, slug]
  );

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedUsages, setSelectedUsages] = useState<string[]>([]);
  const [priceRangeId, setPriceRangeId] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<string>(searchParams.get('sort') || 'featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const query = searchParams.get('q') || '';
  const comboOnly = searchParams.get('combo') === 'true';
  const wishlistOnly = searchParams.get('wishlist') === 'true';

  useEffect(() => {
    const title = activeCategory
      ? `${activeCategory.name} | ${BUSINESS_CONFIG.shortName}`
      : comboOnly
        ? `Value Combos & Gift Sets | ${BUSINESS_CONFIG.shortName}`
        : wishlistOnly
          ? `Saved Wishlist | ${BUSINESS_CONFIG.shortName}`
          : `Shop All Kitchenware & Cookware | ${BUSINESS_CONFIG.shortName}`;

    const desc =
      activeCategory?.description ||
      'Filter stainless steel cookware, pressure cookers, copper & brass utensils, non-stick pans, and dining sets by brand, material, price, and cooktop usage.';

    updatePageSEO({
      title,
      description: desc,
      path: slug ? `/category/${slug}` : '/shop',
    });
  }, [activeCategory, comboOnly, wishlistOnly, slug]);

  useEffect(() => {
    const dialog = filterDialogRef.current;
    if (!dialog) return;
    if (mobileFiltersOpen && !dialog.open) dialog.showModal();
    else if (!mobileFiltersOpen && dialog.open) dialog.close();
  }, [mobileFiltersOpen]);

  const toggleItem = (
    list: string[],
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const resetAllFilters = () => {
    setSelectedBrands([]);
    setSelectedMaterials([]);
    setSelectedUsages([]);
    setPriceRangeId('all');
    setInStockOnly(false);
    setSortBy('featured');
    if (query || comboOnly || wishlistOnly) {
      setSearchParams({});
    }
  };

  const filteredProducts = useMemo(() => {
    const priceRange = PRICE_RANGES.find((r) => r.id === priceRangeId) || PRICE_RANGES[0];
    const q = query.trim().toLowerCase();

    let result = allProducts.filter((p) => {
      if (slug && p.category !== slug) return false;
      if (comboOnly && !p.isCombo) return false;
      if (wishlistOnly && !wishlist.includes(p.id)) return false;
      if (inStockOnly && !p.inStock) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (selectedMaterials.length > 0 && !selectedMaterials.includes(p.material)) return false;
      if (
        selectedUsages.length > 0 &&
        !selectedUsages.some((u) => p.usage.includes(u))
      ) {
        return false;
      }
      if (p.price < priceRange.min || p.price > priceRange.max) return false;
      if (q) {
        const hay = `${p.name} ${p.subtitle} ${p.brand} ${p.material} ${p.description} ${p.usage.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result = [...result].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'discount':
        result = [...result].sort(
          (a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp
        );
        break;
      default:
        result = [...result].sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
    }
    return result;
  }, [allProducts, slug, comboOnly, wishlistOnly, wishlist, inStockOnly, selectedBrands, selectedMaterials, selectedUsages, priceRangeId, query, sortBy]);

  const activeFilterCount =
    selectedBrands.length +
    selectedMaterials.length +
    selectedUsages.length +
    (priceRangeId !== 'all' ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (query ? 1 : 0) +
    (comboOnly ? 1 : 0) +
    (wishlistOnly ? 1 : 0);

  const filterPanelContent = (
    <div className="space-y-7">
      {/* Category quick nav */}
      <div>
        <h2 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#78716A] uppercase">
          Categories
        </h2>
        <ul className="mt-3 space-y-1.5 text-sm">
          <li>
            <Link
              to="/shop"
              onClick={() => setMobileFiltersOpen(false)}
              className={`block rounded-lg px-2.5 py-1.5 transition-colors ${
                !slug ? 'bg-[#F6EAEC] font-semibold text-[#6B1622]' : 'text-[#5F5A54] hover:bg-[#F1EBE2]'
              }`}
            >
              All Kitchenware
            </Link>
          </li>
          {allCategories.map((c) => (
            <li key={c.slug}>
              <Link
                to={`/category/${c.slug}`}
                onClick={() => setMobileFiltersOpen(false)}
                className={`block rounded-lg px-2.5 py-1.5 transition-colors ${
                  slug === c.slug
                    ? 'bg-[#F6EAEC] font-semibold text-[#6B1622]'
                    : 'text-[#5F5A54] hover:bg-[#F1EBE2]'
                }`}
              >
                {c.shortName}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Material Filter */}
      <fieldset className="border-t border-[#E5DED4] pt-5">
        <legend className="font-sans text-xs font-semibold tracking-[0.14em] text-[#78716A] uppercase">
          Material
        </legend>
        <div className="mt-3 space-y-2">
          {MATERIALS.map((mat) => (
            <label key={mat} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#333333]">
              <input
                type="checkbox"
                checked={selectedMaterials.includes(mat)}
                onChange={() => toggleItem(selectedMaterials, mat, setSelectedMaterials)}
                className="h-4 w-4 rounded border-[#C6BEB2] accent-[#8B1E2D]"
              />
              <span>{mat}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Brand Filter */}
      <fieldset className="border-t border-[#E5DED4] pt-5">
        <legend className="font-sans text-xs font-semibold tracking-[0.14em] text-[#78716A] uppercase">
          Brand
        </legend>
        <div className="mt-3 space-y-2">
          {allBrands.map((brand) => (
            <label key={brand} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#333333]">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleItem(selectedBrands, brand, setSelectedBrands)}
                className="h-4 w-4 rounded border-[#C6BEB2] accent-[#8B1E2D]"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Price Filter */}
      <fieldset className="border-t border-[#E5DED4] pt-5">
        <legend className="font-sans text-xs font-semibold tracking-[0.14em] text-[#78716A] uppercase">
          Price Range
        </legend>
        <div className="mt-3 space-y-2">
          {PRICE_RANGES.map((range) => (
            <label key={range.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#333333]">
              <input
                type="radio"
                name="price-range"
                checked={priceRangeId === range.id}
                onChange={() => setPriceRangeId(range.id)}
                className="h-4 w-4 accent-[#8B1E2D]"
              />
              <span>{range.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Usage Filter */}
      <fieldset className="border-t border-[#E5DED4] pt-5">
        <legend className="font-sans text-xs font-semibold tracking-[0.14em] text-[#78716A] uppercase">
          Cooktop &amp; Usage
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {USAGE_TAGS.map((tag) => {
            const active = selectedUsages.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => toggleItem(selectedUsages, tag, setSelectedUsages)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#8B1E2D] bg-[#8B1E2D] text-white'
                    : 'border-[#E5DED4] bg-white text-[#5F5A54] hover:border-[#8B1E2D]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* In-stock */}
      <div className="border-t border-[#E5DED4] pt-5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#333333]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-[#C6BEB2] accent-[#8B1E2D]"
          />
          <span>In stock for fast dispatch</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-[#78716A]">
        <Link to="/" className="hover:text-[#333333]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to="/shop" className="hover:text-[#333333]">Shop</Link>
        {activeCategory && (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-[#333333]">{activeCategory.shortName}</span>
          </>
        )}
      </nav>

      {/* Page Heading */}
      <div className="border-b border-[#E5DED4] pb-7">
        <h1 className="font-display text-3xl font-medium tracking-tight text-[#333333] sm:text-4xl">
          {activeCategory
            ? activeCategory.name
            : comboOnly
              ? 'Value Combos & Gift Sets'
              : wishlistOnly
                ? 'Your Saved Wishlist'
                : 'All Cookware & Kitchenware'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5F5A54] sm:text-base">
          {activeCategory?.description ||
            'Filter by material, trusted brand, budget, or cooktop compatibility to find heirloom essentials built for everyday Indian cooking.'}
        </p>

        {/* Horizontal Category Chips (Mobile-Friendly) */}
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          <Link
            to="/shop"
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              !slug && !comboOnly && !wishlistOnly
                ? 'border-[#333333] bg-[#333333] text-white'
                : 'border-[#E5DED4] bg-white text-[#5F5A54] hover:border-[#8B1E2D]'
            }`}
          >
            All
          </Link>
          {allCategories.map((c) => (
            <Link
              key={c.slug}
              to={`/category/${c.slug}`}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                slug === c.slug
                  ? 'border-[#333333] bg-[#333333] text-white'
                  : 'border-[#E5DED4] bg-white text-[#5F5A54] hover:border-[#8B1E2D]'
              }`}
            >
              {c.shortName}
            </Link>
          ))}
        </div>
      </div>

      {/* Layout Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop Sidebar Filters */}
        <aside aria-label="Filter products" className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-[#E5DED4] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#333333]">
                <SlidersHorizontal className="h-4 w-4 text-[#8B1E2D]" aria-hidden="true" />
                Filters
              </span>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#6B1622] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear ({activeFilterCount})
                </button>
              )}
            </div>
            {filterPanelContent}
          </div>
        </aside>

        {/* Results Column */}
        <div>
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-semibold text-[#333333] lg:hidden"
              >
                <Filter className="h-3.5 w-3.5 text-[#8B1E2D]" aria-hidden="true" />
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </button>
              <p className="text-sm text-[#5F5A54]">
                Showing <strong className="text-[#333333]">{filteredProducts.length}</strong>{' '}
                {filteredProducts.length === 1 ? 'product' : 'products'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-medium text-[#78716A]">
                Sort by
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 cursor-pointer rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-semibold text-[#333333] focus:border-[#8B1E2D] focus:outline-none"
              >
                <option value="featured">Featured &amp; Best Sellers</option>
                <option value="rating">Highest Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Savings</option>
              </select>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.delete('q');
                    setSearchParams(next);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F6EAEC] px-3 py-1 text-xs font-medium text-[#6B1622]"
                >
                  Search: “{query}” <X className="h-3 w-3" />
                </button>
              )}
              {selectedMaterials.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleItem(selectedMaterials, m, setSelectedMaterials)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F1EBE2] px-3 py-1 text-xs font-medium text-[#333333]"
                >
                  {m} <X className="h-3 w-3" />
                </button>
              ))}
              {selectedBrands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => toggleItem(selectedBrands, b, setSelectedBrands)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F1EBE2] px-3 py-1 text-xs font-medium text-[#333333]"
                >
                  {b} <X className="h-3 w-3" />
                </button>
              ))}
              {selectedUsages.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => toggleItem(selectedUsages, u, setSelectedUsages)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F1EBE2] px-3 py-1 text-xs font-medium text-[#333333]"
                >
                  {u} <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetAllFilters}
                className="cursor-pointer px-2 text-xs font-semibold text-[#6B1622] underline"
              >
                Reset all
              </button>
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-[#E5DED4] bg-white px-6 py-16 text-center">
              <h2 className="font-display text-2xl font-medium text-[#333333]">
                No matching cookware found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5F5A54]">
                Try clearing a filter or exploring a broader category to see everything available at our showroom.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#333333] px-7 text-sm font-semibold text-white hover:bg-[#6B1622]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <dialog
        ref={filterDialogRef}
        aria-labelledby="mobile-filter-title"
        closedby="any"
        onClose={() => setMobileFiltersOpen(false)}
        onClick={(e) => {
          if (e.target === filterDialogRef.current) setMobileFiltersOpen(false);
        }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-[min(88vw,360px)] border-0 bg-[#F8F5F0] p-0 text-[#333333] shadow-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-[#E5DED4] bg-white px-5 py-4">
            <h1 id="mobile-filter-title" className="font-display text-xl font-medium">
              Filter Products
            </h1>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Close filters"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#5F5A54] hover:bg-[#F1EBE2]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{filterPanelContent}</div>
          <div className="flex gap-2.5 border-t border-[#E5DED4] bg-white p-4">
            <button
              type="button"
              onClick={resetAllFilters}
              className="h-11 flex-1 cursor-pointer rounded-full border border-[#E5DED4] text-xs font-semibold text-[#333333]"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="h-11 flex-[1.6] cursor-pointer rounded-full bg-[#333333] text-xs font-semibold text-white"
            >
              Show {filteredProducts.length} Items
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
};
