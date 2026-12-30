import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { formatINR } from '../utils/format';
import { OptimizedPicture } from './OptimizedPicture';

const SUGGESTIONS = ['Tri-ply Kadhai', 'Pressure Cooker', 'Copper Handi', 'Brass Masala Dabba', 'Thali Set', 'Dosa Tawa'];

export const SearchOverlay: React.FC = () => {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (searchOpen && !dialog.open) {
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else if (!searchOpen && dialog.open) {
      dialog.close();
    }
  }, [searchOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.usage.some((u) => u.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="search-modal-title"
      closedby="any"
      onClose={() => setSearchOpen(false)}
      onClick={(e) => {
        if (e.target === dialogRef.current) setSearchOpen(false);
      }}
      className="lightbox-dialog mx-auto mt-10 w-[calc(100%-2rem)] max-w-2xl rounded-3xl border border-[#E5DED4] bg-white p-0 text-[#333333] shadow-2xl sm:mt-20"
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 id="search-modal-title" className="font-display text-lg font-medium">
            Search Kitchenware
          </h1>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#5F5A54] hover:bg-[#F1EBE2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#78716A]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search kadhai, cooker, copper, thali, Hawkins..."
            aria-label="Search products"
            className="h-12 w-full rounded-full border border-[#E5DED4] bg-[#F8F5F0] pr-24 pl-11 text-sm text-[#333333] placeholder:text-[#78716A] focus:border-[#8B1E2D] focus:outline-none"
          />
          <button
            type="submit"
            className="absolute top-1.5 right-1.5 h-9 cursor-pointer rounded-full bg-[#333333] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6B1622]"
          >
            Search
          </button>
        </form>

        {/* Quick suggestions */}
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="cursor-pointer rounded-full border border-[#E5DED4] bg-[#F8F5F0] px-3 py-1 text-xs font-medium text-[#5F5A54] transition-colors hover:border-[#8B1E2D] hover:text-[#6B1622]"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Instant results */}
        <div className="mt-5 border-t border-[#E5DED4] pt-4">
          <p className="mb-3 text-xs font-semibold tracking-wider text-[#78716A] uppercase">
            {query.trim() ? `${matches.length} Matching Products` : 'Popular Essentials'}
          </p>
          {matches.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#5F5A54]">
              No products matched “{query}”. Try “kadhai”, “copper”, or “cooker”.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {matches.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/product/${p.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-[#F8F5F0]"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F8F5F0]">
                      <OptimizedPicture
                        base={p.imageBases[0]}
                        alt={p.imageAlts[0]}
                        widths={[400]}
                        sizes="56px"
                        width={56}
                        height={56}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#333333]">{p.name}</p>
                      <p className="text-xs text-[#78716A]">{p.material}</p>
                      <p className="text-xs font-bold text-[#6B1622]">{formatINR(p.price)}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#8B1E2D]" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
};
