'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Boxes,
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  IndianRupee,
  PackageX,
  RefreshCw,
  ShoppingBag,
  Tag,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api, getAdminToken } from '../../lib/api';
import { formatINR } from '../../utils/format';
import { KpiCard, STATUS_COLORS } from './adminShared';

type RangeKey = 'daily' | 'weekly' | 'monthly' | 'yearly';

interface OverviewPayload {
  stats: {
    totalRevenue: number;
    todayRevenue: number;
    monthRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    processingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalProducts: number;
    totalCategories: number;
    totalBrands: number;
    lowStockCount: number;
    outOfStockCount: number;
    totalCustomers: number;
    unreadNotifications: number;
  };
  salesSeries: { label: string; value: number }[];
  recentOrders: Array<{ orderId: string; customerName: string; total: number; status: string; createdAt?: string; placedAt?: string; orderType?: string }>;
  bestSellingProducts: Array<{ name: string; brand: string; price: number; soldCount?: number; stockQty?: number }>;
  topCategories: { category: string; revenue: number }[];
  recentCustomers: Array<{ name: string; phone: string; totalOrders?: number; totalSpent?: number; createdAt?: string }>;
  lowStockAlerts: Array<{ name: string; sku?: string; stockQty?: number; lowStockThreshold?: number }>;
  recentActivities: Array<{ adminName: string; action: string; module: string; details?: string; createdAt: string }>;
}

export const AdminDashboardTab: React.FC<{
  onQuickAddProduct: () => void;
  onQuickAddCategory: () => void;
  onQuickWalkIn: () => void;
  onGoToTab: (tab: string) => void;
}> = ({ onQuickAddProduct, onQuickAddCategory, onQuickWalkIn, onGoToTab }) => {
  const { allProducts, allCategories, allBrands, orders, apiConnected } = useStore();
  const [range, setRange] = useState<RangeKey>('monthly');
  const [loading, setLoading] = useState(false);
  const [liveData, setLiveData] = useState<OverviewPayload | null>(null);

  const loadOverview = async (r: RangeKey) => {
    if (!apiConnected || !getAdminToken()) return;
    setLoading(true);
    try {
      const data = await api.get<OverviewPayload>(`/admin/overview?range=${r}`);
      setLiveData(data);
    } catch {
      setLiveData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, apiConnected]);

  // Fallback derived strictly from real local orders/catalog when MongoDB server is offline
  const computed = useMemo<OverviewPayload>(() => {
    const valid = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded');
    const now = new Date();
    const todayStr = now.toDateString();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const totalRevenue = valid.reduce((s, o) => s + o.total, 0);
    const todayRevenue = valid
      .filter((o) => new Date(o.placedAt).toDateString() === todayStr)
      .reduce((s, o) => s + o.total, 0);
    const monthRevenue = valid
      .filter((o) => {
        const d = new Date(o.placedAt);
        return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
      })
      .reduce((s, o) => s + o.total, 0);

    const customerMap = new Map<string, { name: string; phone: string; totalOrders: number; totalSpent: number }>();
    for (const o of orders) {
      const prev = customerMap.get(o.phone) || { name: o.customerName, phone: o.phone, totalOrders: 0, totalSpent: 0 };
      prev.totalOrders += 1;
      prev.totalSpent += o.total;
      customerMap.set(o.phone, prev);
    }

    const catMap = new Map<string, number>();
    for (const p of allProducts) {
      catMap.set(p.category, (catMap.get(p.category) || 0) + (p.soldCount || 0) * p.price);
    }

    const buckets = new Map<string, number>();
    for (const o of valid) {
      const d = new Date(o.placedAt);
      const key =
        range === 'daily'
          ? `${d.getHours()}:00`
          : range === 'weekly'
            ? d.toLocaleDateString('en-IN', { weekday: 'short' })
            : range === 'yearly'
              ? String(d.getFullYear())
              : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      buckets.set(key, (buckets.get(key) || 0) + o.total);
    }

    const lowStock = allProducts.filter((p) => (p.stockQty ?? 25) > 0 && (p.stockQty ?? 25) <= (p.lowStockThreshold ?? 5));
    const outStock = allProducts.filter((p) => !p.inStock || (p.stockQty ?? 25) <= 0);

    return {
      stats: {
        totalRevenue,
        todayRevenue,
        monthRevenue,
        totalOrders: orders.length,
        pendingOrders: orders.filter((o) => (o.status || 'Pending') === 'Pending').length,
        processingOrders: orders.filter((o) =>
          ['Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Dispatched'].includes(o.status || '')
        ).length,
        completedOrders: orders.filter((o) => o.status === 'Delivered').length,
        cancelledOrders: orders.filter((o) => ['Cancelled', 'Returned', 'Refunded'].includes(o.status || '')).length,
        totalProducts: allProducts.length,
        totalCategories: allCategories.length,
        totalBrands: allBrands.length,
        lowStockCount: lowStock.length,
        outOfStockCount: outStock.length,
        totalCustomers: customerMap.size,
        unreadNotifications: 0,
      },
      salesSeries: Array.from(buckets.entries()).slice(-12).map(([label, value]) => ({ label, value })),
      recentOrders: orders.slice(0, 8).map((o) => ({
        orderId: o.orderId,
        customerName: o.customerName,
        total: o.total,
        status: o.status || 'Pending',
        placedAt: o.placedAt,
        orderType: o.orderType || 'online',
      })),
      bestSellingProducts: [...allProducts]
        .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
        .slice(0, 6)
        .map((p) => ({ name: p.name, brand: p.brand, price: p.price, soldCount: p.soldCount || 0, stockQty: p.stockQty })),
      topCategories: Array.from(catMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([category, revenue]) => ({ category, revenue })),
      recentCustomers: Array.from(customerMap.values()).slice(0, 6),
      lowStockAlerts: [...outStock, ...lowStock].slice(0, 8).map((p) => ({
        name: p.name,
        sku: p.sku,
        stockQty: p.stockQty ?? 0,
        lowStockThreshold: p.lowStockThreshold ?? 5,
      })),
      recentActivities: [],
    };
  }, [allProducts, allCategories, allBrands, orders, range]);

  const data = liveData || computed;
  const s = data.stats;
  const maxSale = Math.max(1, ...data.salesSeries.map((x) => x.value));

  return (
    <div className="space-y-6">
      {/* Quick Action Bar (Preserved from existing dashboard) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DED4] bg-white p-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#333333]">Store Overview</h2>
          <p className="text-xs text-[#78716A]">
            {liveData ? 'Live MongoDB metrics & real-time aggregations' : 'Local browser snapshot (connect MongoDB server for live multi-device sync)'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onQuickAddProduct}
            className="cursor-pointer rounded-full bg-[#8B1E2D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6F1623]"
          >
            + Add New Product
          </button>
          <button
            type="button"
            onClick={onQuickAddCategory}
            className="cursor-pointer rounded-full border border-[#8B1E2D] bg-white px-4 py-2 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F6EAEC]"
          >
            + Add New Category
          </button>
          <button
            type="button"
            onClick={onQuickWalkIn}
            className="cursor-pointer rounded-full bg-[#333333] px-4 py-2 text-xs font-semibold text-white hover:bg-black"
          >
            + Create Walk-in Order
          </button>
          {apiConnected && (
            <button
              type="button"
              onClick={() => void loadOverview(range)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] text-[#333333] hover:bg-[#F8F5F0]"
              aria-label="Refresh overview"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* 14 KPI Dashboard Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <KpiCard label="Total Revenue" value={formatINR(s.totalRevenue)} icon={<IndianRupee className="h-4 w-4" />} tone="burgundy" />
        <KpiCard label="Today's Revenue" value={formatINR(s.todayRevenue)} icon={<TrendingUp className="h-4 w-4" />} tone="success" />
        <KpiCard label="Monthly Revenue" value={formatINR(s.monthRevenue)} icon={<Calendar className="h-4 w-4" />} />
        <KpiCard label="Total Orders" value={s.totalOrders} icon={<ShoppingBag className="h-4 w-4" />} />
        <KpiCard label="Pending Orders" value={s.pendingOrders} icon={<Clock className="h-4 w-4" />} tone={s.pendingOrders > 0 ? 'warning' : 'default'} />
        <KpiCard label="Processing" value={s.processingOrders} icon={<RefreshCw className="h-4 w-4" />} />
        <KpiCard label="Completed" value={s.completedOrders} icon={<CheckCircle2 className="h-4 w-4" />} tone="success" />
        <KpiCard label="Cancelled / Ret." value={s.cancelledOrders} icon={<XCircle className="h-4 w-4" />} tone={s.cancelledOrders > 0 ? 'danger' : 'default'} />
        <KpiCard label="Total Products" value={s.totalProducts} icon={<Boxes className="h-4 w-4" />} />
        <KpiCard label="Total Categories" value={s.totalCategories} icon={<FolderKanban className="h-4 w-4" />} />
        <KpiCard label="Total Brands" value={s.totalBrands} icon={<Tag className="h-4 w-4" />} />
        <KpiCard label="Low Stock" value={s.lowStockCount} icon={<AlertTriangle className="h-4 w-4" />} tone={s.lowStockCount > 0 ? 'warning' : 'default'} />
        <KpiCard label="Out of Stock" value={s.outOfStockCount} icon={<PackageX className="h-4 w-4" />} tone={s.outOfStockCount > 0 ? 'danger' : 'default'} />
        <KpiCard label="Total Customers" value={s.totalCustomers} icon={<Users className="h-4 w-4" />} tone="burgundy" />
      </div>

      {/* Sales Graph */}
      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#333333]">Sales Revenue Trend</h3>
            <p className="text-xs text-[#78716A]">Dynamic aggregation across valid online & walk-in orders</p>
          </div>
          <div className="inline-flex rounded-full border border-[#E5DED4] bg-[#F8F5F0] p-1">
            {(['daily', 'weekly', 'monthly', 'yearly'] as RangeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  range === key ? 'bg-[#8B1E2D] text-white' : 'text-[#5C5550] hover:text-[#8B1E2D]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        {data.salesSeries.length === 0 ? (
          <div className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-[#D8D0C5] bg-[#F8F5F0]/60 text-xs text-[#78716A]">
            No sales recorded in this period yet. Create a walk-in order or receive an online order to plot live revenue.
          </div>
        ) : (
          <div className="flex h-52 items-end gap-2 overflow-x-auto pt-4 pb-2">
            {data.salesSeries.map((pt) => {
              const pct = Math.max(6, Math.round((pt.value / maxSale) * 100));
              return (
                <div key={pt.label} className="flex min-w-[52px] flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-[#8B1E2D]">{formatINR(pt.value)}</span>
                  <div className="flex h-36 w-full items-end justify-center">
                    <div
                      className="w-8 rounded-t-xl bg-gradient-to-t from-[#6F1623] to-[#B03445] transition-all"
                      style={{ height: `${pct}%` }}
                      title={`${pt.label}: ${formatINR(pt.value)}`}
                    />
                  </div>
                  <span className="truncate text-[10px] font-medium text-[#78716A]">{pt.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lower Analytics Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#333333]">Recent Orders</h3>
            <button type="button" onClick={() => onGoToTab('orders')} className="cursor-pointer text-xs font-semibold text-[#8B1E2D] hover:underline">
              View All →
            </button>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#78716A]">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5DED4] text-[#78716A]">
                    <th className="py-2 font-medium">Order</th>
                    <th className="py-2 font-medium">Customer</th>
                    <th className="py-2 font-medium">Amount</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE1]">
                  {data.recentOrders.map((o) => (
                    <tr key={o.orderId}>
                      <td className="py-2.5 font-semibold text-[#333333]">
                        {o.orderId}
                        {o.orderType === 'walk-in' && (
                          <span className="ml-1.5 rounded bg-[#F6EAEC] px-1.5 py-0.5 text-[10px] text-[#8B1E2D]">POS</span>
                        )}
                      </td>
                      <td className="py-2.5 text-[#5C5550]">{o.customerName}</td>
                      <td className="py-2.5 font-semibold text-[#333333]">{formatINR(o.total)}</td>
                      <td className="py-2.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[o.status] || 'bg-stone-100'}`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-[#333333]">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> Low & Out-of-Stock Alerts
            </h3>
            <button type="button" onClick={() => onGoToTab('inventory')} className="cursor-pointer text-xs font-semibold text-[#8B1E2D] hover:underline">
              Manage Inventory →
            </button>
          </div>
          {data.lowStockAlerts.length === 0 ? (
            <p className="py-6 text-center text-xs text-emerald-700">All products are comfortably stocked.</p>
          ) : (
            <ul className="divide-y divide-[#F0EAE1] text-xs">
              {data.lowStockAlerts.map((p, idx) => (
                <li key={`${p.name}-${idx}`} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#333333]">{p.name}</div>
                    {p.sku && <div className="text-[10px] text-[#78716A]">SKU: {p.sku}</div>}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      (p.stockQty ?? 0) <= 0 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {(p.stockQty ?? 0) <= 0 ? 'OUT OF STOCK' : `${p.stockQty} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Best Selling Products */}
        <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
          <h3 className="mb-3 font-display text-base font-bold text-[#333333]">Best-Selling Products</h3>
          <ul className="divide-y divide-[#F0EAE1] text-xs">
            {data.bestSellingProducts.map((p, idx) => (
              <li key={`${p.name}-${idx}`} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-[#333333]">{p.name}</div>
                  <div className="text-[10px] text-[#78716A]">{p.brand} · {formatINR(p.price)}</div>
                </div>
                <span className="rounded-full bg-[#F6EAEC] px-2.5 py-0.5 text-[10px] font-semibold text-[#8B1E2D]">
                  {p.soldCount ?? 0} sold
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Top Categories & Customers / Activities */}
        <div className="space-y-5">
          <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
            <h3 className="mb-3 font-display text-base font-bold text-[#333333]">Top-Performing Categories</h3>
            {data.topCategories.length === 0 ? (
              <p className="py-4 text-xs text-[#78716A]">Category revenue appears as orders are recorded.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {data.topCategories.map((c) => (
                  <li key={c.category} className="flex items-center justify-between gap-2">
                    <span className="capitalize text-[#333333]">{c.category.replace(/-/g, ' ')}</span>
                    <span className="font-semibold text-[#8B1E2D]">{formatINR(c.revenue)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
            <h3 className="mb-3 flex items-center gap-1.5 font-display text-base font-bold text-[#333333]">
              <Activity className="h-4 w-4 text-[#8B1E2D]" /> Recent Customers & Admin Activity
            </h3>
            {data.recentActivities.length > 0 ? (
              <ul className="divide-y divide-[#F0EAE1] text-xs">
                {data.recentActivities.slice(0, 5).map((a, i) => (
                  <li key={i} className="py-2">
                    <span className="font-semibold text-[#333333]">{a.adminName}</span>{' '}
                    <span className="text-[#8B1E2D]">{a.action}</span>{' '}
                    <span className="text-[#78716A]">in {a.module}</span>
                    {a.details && <div className="text-[10px] text-[#78716A]">{a.details}</div>}
                  </li>
                ))}
              </ul>
            ) : data.recentCustomers.length > 0 ? (
              <ul className="divide-y divide-[#F0EAE1] text-xs">
                {data.recentCustomers.map((c) => (
                  <li key={c.phone} className="flex items-center justify-between py-2">
                    <span className="font-semibold text-[#333333]">{c.name} ({c.phone})</span>
                    <span className="text-[#8B1E2D]">{formatINR(c.totalSpent || 0)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-xs text-[#78716A]">Activity logs appear automatically once MongoDB backend is connected.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
