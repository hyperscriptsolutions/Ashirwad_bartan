'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, Boxes, PackageX, Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api, getAdminToken } from '../../lib/api';
import { AdminModal, KpiCard, exportRowsToCSV } from './adminShared';

interface InvProduct {
  _id?: string;
  id?: string;
  name: string;
  sku?: string;
  category: string;
  brand: string;
  stockQty: number;
  lowStockThreshold: number;
  inStock: boolean;
  price: number;
  variants?: { id: string; label: string; stockQty?: number; inStock: boolean }[];
}

interface InvLog {
  _id?: string;
  productName: string;
  type: string;
  qtyChange: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  adminName?: string;
  createdAt: string;
}

export const AdminInventoryTab: React.FC = () => {
  const { allProducts, updateProduct, apiConnected, showToast } = useStore();
  const [liveProducts, setLiveProducts] = useState<InvProduct[] | null>(null);
  const [logs, setLogs] = useState<InvLog[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [adjTarget, setAdjTarget] = useState<InvProduct | null>(null);
  const [adjType, setAdjType] = useState<'stock_in' | 'stock_out' | 'adjustment'>('stock_in');
  const [adjQty, setAdjQty] = useState('10');
  const [adjReason, setAdjReason] = useState('');
  const [busy, setBusy] = useState(false);

  const loadInventory = async () => {
    if (!apiConnected || !getAdminToken()) return;
    try {
      const data = await api.get<{ products: InvProduct[]; logs: InvLog[] }>('/admin/inventory');
      setLiveProducts(data.products);
      setLogs(data.logs || []);
    } catch {
      setLiveProducts(null);
    }
  };

  useEffect(() => {
    void loadInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiConnected]);

  const items: InvProduct[] = useMemo(() => {
    if (liveProducts) return liveProducts;
    return allProducts.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku || p.variants[0]?.sku || p.id.toUpperCase(),
      category: p.category,
      brand: p.brand,
      stockQty: p.stockQty ?? (p.inStock ? 25 : 0),
      lowStockThreshold: p.lowStockThreshold ?? 5,
      inStock: p.inStock,
      price: p.price,
      variants: p.variants,
    }));
  }, [liveProducts, allProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((p) => {
      if (filter === 'out' && p.stockQty > 0) return false;
      if (filter === 'low' && (p.stockQty <= 0 || p.stockQty > p.lowStockThreshold)) return false;
      if (q && !`${p.name} ${p.sku || ''} ${p.brand}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, filter]);

  const totalUnits = items.reduce((s, p) => s + (p.stockQty || 0), 0);
  const lowCount = items.filter((p) => p.stockQty > 0 && p.stockQty <= p.lowStockThreshold).length;
  const outCount = items.filter((p) => p.stockQty <= 0).length;

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjTarget) return;
    const qtyNum = Math.max(0, Number(adjQty) || 0);
    setBusy(true);
    try {
      if (liveProducts && adjTarget._id) {
        await api.post('/admin/inventory/adjust', {
          productId: adjTarget._id,
          type: adjType,
          qty: qtyNum,
          reason: adjReason,
        });
        showToast(`Inventory updated for ${adjTarget.name}`);
        await loadInventory();
      } else if (adjTarget.id) {
        const nextQty =
          adjType === 'stock_in'
            ? adjTarget.stockQty + qtyNum
            : adjType === 'stock_out'
              ? Math.max(0, adjTarget.stockQty - qtyNum)
              : qtyNum;
        updateProduct(adjTarget.id, { inStock: nextQty > 0 });
        setLogs((prev) => [
          {
            productName: adjTarget.name,
            type: adjType,
            qtyChange: nextQty - adjTarget.stockQty,
            previousStock: adjTarget.stockQty,
            newStock: nextQty,
            reason: adjReason || 'Local adjustment',
            adminName: 'Local Admin',
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        showToast(`Stock status updated (${nextQty > 0 ? 'In Stock' : 'Out of Stock'})`);
      }
      setAdjTarget(null);
      setAdjReason('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Stock adjustment failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard label="Total Available Units" value={totalUnits} icon={<Boxes className="h-4 w-4" />} tone="burgundy" />
        <KpiCard label="Low-Stock Products" value={lowCount} icon={<AlertTriangle className="h-4 w-4" />} tone={lowCount > 0 ? 'warning' : 'default'} />
        <KpiCard label="Out-of-Stock Products" value={outCount} icon={<PackageX className="h-4 w-4" />} tone={outCount > 0 ? 'danger' : 'default'} />
      </div>

      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78716A]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, product, or brand..."
              className="h-10 w-full rounded-full border border-[#D8D0C5] bg-[#F8F5F0] pr-4 pl-9 text-xs focus:border-[#8B1E2D] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'low', 'out'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                  filter === f ? 'bg-[#8B1E2D] text-white' : 'border border-[#E5DED4] bg-white text-[#5C5550]'
                }`}
              >
                {f === 'all' ? 'All Stock' : f === 'low' ? 'Low Stock' : 'Out of Stock'}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                exportRowsToCSV(
                  'aashirwad-inventory-report.csv',
                  filtered.map((p) => ({
                    Name: p.name,
                    SKU: p.sku || '',
                    Brand: p.brand,
                    Category: p.category,
                    StockQty: p.stockQty,
                    Threshold: p.lowStockThreshold,
                    Status: p.stockQty <= 0 ? 'Out of Stock' : p.stockQty <= p.lowStockThreshold ? 'Low Stock' : 'Healthy',
                  }))
                )
              }
              className="cursor-pointer rounded-full border border-[#8B1E2D] px-3 py-1.5 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F6EAEC]"
            >
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5DED4] text-[#78716A]">
                <th className="py-2.5 font-semibold">Product</th>
                <th className="py-2.5 font-semibold">SKU</th>
                <th className="py-2.5 font-semibold">Stock Qty</th>
                <th className="py-2.5 font-semibold">Threshold</th>
                <th className="py-2.5 font-semibold">Status</th>
                <th className="py-2.5 text-right font-semibold">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE1]">
              {filtered.map((p) => {
                const status =
                  p.stockQty <= 0
                    ? { label: 'Out of Stock', cls: 'bg-rose-50 text-rose-700 border-rose-200' }
                    : p.stockQty <= p.lowStockThreshold
                      ? { label: 'Low Stock', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
                      : { label: 'In Stock', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
                return (
                  <tr key={p._id || p.id}>
                    <td className="py-3 pr-2">
                      <div className="font-semibold text-[#333333]">{p.name}</div>
                      <div className="text-[11px] text-[#78716A]">{p.brand}</div>
                    </td>
                    <td className="py-3 text-[#5C5550]">{p.sku || '—'}</td>
                    <td className="py-3 font-bold text-[#333333]">{p.stockQty}</td>
                    <td className="py-3 text-[#78716A]">{p.lowStockThreshold}</td>
                    <td className="py-3">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${status.cls}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjTarget(p);
                          setAdjType('stock_in');
                          setAdjQty('10');
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F6EAEC] px-3 py-1 text-[11px] font-semibold text-[#8B1E2D] hover:bg-[#8B1E2D] hover:text-white"
                      >
                        <SlidersHorizontal className="h-3 w-3" /> Adjust
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement History */}
      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <h3 className="mb-3 font-display text-base font-bold text-[#333333]">Stock Movement History</h3>
        {logs.length === 0 ? (
          <p className="py-4 text-xs text-[#78716A]">Stock in/out logs & idempotent order deductions will appear here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DED4] text-[#78716A]">
                  <th className="py-2">Product</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Change</th>
                  <th className="py-2">New Stock</th>
                  <th className="py-2">Reason</th>
                  <th className="py-2">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1]">
                {logs.map((l, i) => (
                  <tr key={l._id || i}>
                    <td className="py-2 font-semibold text-[#333333]">{l.productName}</td>
                    <td className="py-2 capitalize text-[#5C5550]">{l.type.replace('_', ' ')}</td>
                    <td className={`py-2 font-bold ${l.qtyChange >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {l.qtyChange >= 0 ? `+${l.qtyChange}` : l.qtyChange}
                    </td>
                    <td className="py-2 font-semibold">{l.newStock}</td>
                    <td className="py-2 text-[#78716A]">{l.reason || '—'}</td>
                    <td className="py-2 text-[#78716A]">{l.adminName || 'System'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal open={Boolean(adjTarget)} title={`Adjust Stock — ${adjTarget?.name || ''}`} onClose={() => setAdjTarget(null)} maxWidthClass="max-w-md">
        <form onSubmit={handleAdjust} className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'stock_in', label: 'Stock In', icon: <ArrowUpCircle className="h-4 w-4" /> },
              { id: 'stock_out', label: 'Stock Out', icon: <ArrowDownCircle className="h-4 w-4" /> },
              { id: 'adjustment', label: 'Set Exact', icon: <SlidersHorizontal className="h-4 w-4" /> },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAdjType(opt.id as typeof adjType)}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-2.5 text-[11px] font-semibold ${
                  adjType === opt.id ? 'border-[#8B1E2D] bg-[#F6EAEC] text-[#8B1E2D]' : 'border-[#E5DED4] text-[#5C5550]'
                }`}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#333333]">Quantity</label>
            <input
              type="number"
              min={0}
              required
              value={adjQty}
              onChange={(e) => setAdjQty(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3 text-sm focus:border-[#8B1E2D] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#333333]">Reason / Supplier Note</label>
            <input
              type="text"
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              placeholder="e.g., Fresh stock arrived from distributor"
              className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#8B1E2D] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full cursor-pointer rounded-full bg-[#8B1E2D] py-2.5 text-sm font-semibold text-white hover:bg-[#6F1623] disabled:opacity-60"
          >
            {busy ? 'Updating...' : 'Save Stock Adjustment'}
          </button>
        </form>
      </AdminModal>
    </div>
  );
};
