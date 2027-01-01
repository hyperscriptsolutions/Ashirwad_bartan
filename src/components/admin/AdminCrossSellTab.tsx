'use client';
import React, { useState } from 'react';
import { Link2, Save, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api, getAdminToken } from '../../lib/api';

export const AdminCrossSellTab: React.FC = () => {
  const { allProducts, allCategories, updateProduct, updateCategory, apiConnected, showToast } = useStore();
  const [search, setSearch] = useState('');
  const [selectedProdId, setSelectedProdId] = useState(allProducts[0]?.id || '');
  const [saving, setSaving] = useState(false);

  const selectedProd = allProducts.find((p) => p.id === selectedProdId);
  const [addonIds, setAddonIds] = useState<string[]>(selectedProd?.addonIds || []);
  const [crossSellIds, setCrossSellIds] = useState<string[]>(selectedProd?.crossSellIds || []);
  const [relatedIds, setRelatedIds] = useState<string[]>(selectedProd?.relatedIds || []);

  const pickProduct = (id: string) => {
    setSelectedProdId(id);
    const p = allProducts.find((x) => x.id === id);
    setAddonIds(p?.addonIds || []);
    setCrossSellIds(p?.crossSellIds || []);
    setRelatedIds(p?.relatedIds || []);
  };

  const toggleId = (list: string[], setList: (v: string[]) => void, targetId: string) => {
    setList(list.includes(targetId) ? list.filter((x) => x !== targetId) : [...list, targetId]);
  };

  const handleSaveProductRecs = async () => {
    if (!selectedProd) return;
    setSaving(true);
    try {
      updateProduct(selectedProd.id, { addonIds });
      if (apiConnected && getAdminToken() && selectedProd._id) {
        await api.put(`/admin/products/${selectedProd._id}/cross-sell`, {
          addonIds,
          crossSellIds,
          relatedIds,
        });
      }
      showToast(`Saved recommendations for "${selectedProd.name}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save recommendations');
    } finally {
      setSaving(false);
    }
  };

  const candidates = allProducts.filter(
    (p) =>
      p.id !== selectedProdId &&
      `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#333333]">
              <Link2 className="h-5 w-5 text-[#8B1E2D]" /> Cross-Selling & Product Recommendations
            </h2>
            <p className="text-xs text-[#78716A]">
              Pair Dinner Sets with spoon sets, glass sets, serving bowls, and accessories shown on Product Detail & Cart pages.
            </p>
          </div>
          <button
            type="button"
            disabled={saving || !selectedProd}
            onClick={() => void handleSaveProductRecs()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E2D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6F1623] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Pairings'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_1fr]">
          {/* Product selector */}
          <div className="space-y-2 rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/60 p-3">
            <label className="text-xs font-semibold text-[#333333]">Select Primary Product</label>
            <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
              {allProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => pickProduct(p.id)}
                  className={`w-full cursor-pointer rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                    p.id === selectedProdId
                      ? 'border-[#8B1E2D] bg-[#8B1E2D] text-white'
                      : 'border-[#E5DED4] bg-white text-[#333333] hover:bg-[#F6EAEC]'
                  }`}
                >
                  <div className="truncate font-semibold">{p.name}</div>
                  <div className={`text-[10px] ${p.id === selectedProdId ? 'text-white/80' : 'text-[#78716A]'}`}>
                    {p.brand} · {(p.addonIds?.length || 0)} add-ons linked
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Pairing checkboxes */}
          <div className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78716A]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter complementary items..."
                className="h-9 w-full rounded-full border border-[#D8D0C5] bg-[#F8F5F0] pr-4 pl-9 text-xs focus:border-[#8B1E2D] focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E5DED4]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F5F0] text-[#78716A]">
                  <tr>
                    <th className="p-3">Candidate Product</th>
                    <th className="p-3 text-center">Complementary Add-On</th>
                    <th className="p-3 text-center">Frequently Bought Together</th>
                    <th className="p-3 text-center">Related</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE1]">
                  {candidates.map((c) => (
                    <tr key={c.id}>
                      <td className="p-3">
                        <div className="font-semibold text-[#333333]">{c.name}</div>
                        <div className="text-[10px] text-[#78716A]">{c.brand} · {c.category.replace(/-/g, ' ')}</div>
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={addonIds.includes(c.id)}
                          onChange={() => toggleId(addonIds, setAddonIds, c.id)}
                          className="h-4 w-4 accent-[#8B1E2D]"
                        />
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={crossSellIds.includes(c.id)}
                          onChange={() => toggleId(crossSellIds, setCrossSellIds, c.id)}
                          className="h-4 w-4 accent-[#8B1E2D]"
                        />
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={relatedIds.includes(c.id)}
                          onChange={() => toggleId(relatedIds, setRelatedIds, c.id)}
                          className="h-4 w-4 accent-[#8B1E2D]"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Category-level Cross-Sell */}
      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <h3 className="mb-3 font-display text-base font-bold text-[#333333]">Category-Level Recommendations</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {allCategories.map((cat) => (
            <div key={cat.slug} className="rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/50 p-3 text-xs">
              <div className="font-semibold text-[#333333]">{cat.name}</div>
              <input
                type="text"
                defaultValue={(cat.recommendedCategorySlugs || []).join(', ')}
                onBlur={(e) => {
                  const slugs = e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  updateCategory(cat.slug, { recommendedCategorySlugs: slugs });
                }}
                placeholder="e.g., glassware, kitchen-accessories"
                className="mt-2 h-9 w-full rounded-xl border border-[#D8D0C5] bg-white px-2.5 text-[11px] focus:border-[#8B1E2D] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
