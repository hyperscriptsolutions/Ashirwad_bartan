'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { Ban, CheckCircle2, Eye, Search, Users } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api, getAdminToken } from '../../lib/api';
import { formatINR } from '../../utils/format';
import { AdminModal, KpiCard, STATUS_COLORS } from './adminShared';

interface CustomerRow {
  _id?: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  totalOrders: number;
  totalSpent: number;
  isBlocked?: boolean;
  createdAt?: string;
  lastOrderAt?: string;
}

export const AdminCustomersTab: React.FC = () => {
  const { orders, apiConnected, showToast } = useStore();
  const [liveCustomers, setLiveCustomers] = useState<CustomerRow[] | null>(null);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<CustomerRow | null>(null);
  const [selectedOrders, setSelectedOrders] = useState<Array<{ orderId: string; total: number; status: string; createdAt?: string; placedAt?: string }>>([]);

  const loadCustomers = async () => {
    if (!apiConnected || !getAdminToken()) return;
    try {
      const data = await api.get<{ customers: CustomerRow[] }>('/admin/customers');
      setLiveCustomers(data.customers);
    } catch {
      setLiveCustomers(null);
    }
  };

  useEffect(() => {
    void loadCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiConnected]);

  const customers: CustomerRow[] = useMemo(() => {
    if (liveCustomers) return liveCustomers;
    const map = new Map<string, CustomerRow>();
    for (const o of orders) {
      const prev = map.get(o.phone) || {
        name: o.customerName,
        phone: o.phone,
        email: o.email,
        address: o.address,
        city: o.city,
        totalOrders: 0,
        totalSpent: 0,
        createdAt: o.placedAt,
        lastOrderAt: o.placedAt,
      };
      prev.totalOrders += 1;
      prev.totalSpent += o.total;
      map.set(o.phone, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [liveCustomers, orders]);

  const filtered = customers.filter((c) =>
    `${c.name} ${c.phone} ${c.email || ''} ${c.city || ''}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const openDetail = async (c: CustomerRow) => {
    setSelected(c);
    if (liveCustomers && c._id) {
      try {
        const res = await api.get<{ customer: CustomerRow; orders: typeof selectedOrders }>(`/admin/customers/${c._id}`);
        setSelectedOrders(res.orders || []);
        return;
      } catch {
        // fallback below
      }
    }
    setSelectedOrders(
      orders
        .filter((o) => o.phone === c.phone)
        .map((o) => ({ orderId: o.orderId, total: o.total, status: o.status || 'Pending', placedAt: o.placedAt }))
    );
  };

  const toggleBlock = async (c: CustomerRow) => {
    if (!c._id || !apiConnected) {
      showToast('Connect MongoDB server to persist customer block status.');
      return;
    }
    try {
      await api.put(`/admin/customers/${c._id}/block`, { isBlocked: !c.isBlocked });
      showToast(c.isBlocked ? `${c.name} unblocked` : `${c.name} blocked`);
      await loadCustomers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard label="Total Customers" value={customers.length} icon={<Users className="h-4 w-4" />} tone="burgundy" />
        <KpiCard label="Total Lifetime Spend" value={formatINR(customers.reduce((s, c) => s + c.totalSpent, 0))} icon={<CheckCircle2 className="h-4 w-4" />} tone="success" />
        <KpiCard label="Blocked Accounts" value={customers.filter((c) => c.isBlocked).length} icon={<Ban className="h-4 w-4" />} />
      </div>

      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <div className="relative mb-4 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78716A]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, phone, or email..."
            className="h-10 w-full rounded-full border border-[#D8D0C5] bg-[#F8F5F0] pr-4 pl-9 text-xs focus:border-[#8B1E2D] focus:outline-none"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#78716A]">No customers recorded yet. Customers appear automatically when orders are placed.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DED4] text-[#78716A]">
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">Phone / Email</th>
                  <th className="py-2.5">Orders</th>
                  <th className="py-2.5">Total Spend</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1]">
                {filtered.map((c) => (
                  <tr key={c._id || c.phone}>
                    <td className="py-3 font-semibold text-[#333333]">{c.name}</td>
                    <td className="py-3 text-[#5C5550]">
                      <div>{c.phone}</div>
                      {c.email && <div className="text-[11px] text-[#78716A]">{c.email}</div>}
                    </td>
                    <td className="py-3 font-semibold">{c.totalOrders}</td>
                    <td className="py-3 font-bold text-[#8B1E2D]">{formatINR(c.totalSpent)}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${c.isBlocked ? 'bg-rose-100 text-rose-800' : 'bg-emerald-50 text-emerald-700'}`}>
                        {c.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => void openDetail(c)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5DED4] px-2.5 py-1 text-[11px] font-semibold text-[#333333] hover:bg-[#F8F5F0]"
                        >
                          <Eye className="h-3 w-3" /> History
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleBlock(c)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            c.isBlocked ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          <Ban className="h-3 w-3" /> {c.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal open={Boolean(selected)} title={`Customer Profile — ${selected?.name || ''}`} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F8F5F0] p-4 sm:grid-cols-2">
              <div><span className="text-[#78716A]">Phone:</span> <strong className="text-[#333333]">{selected.phone}</strong></div>
              <div><span className="text-[#78716A]">Email:</span> <strong className="text-[#333333]">{selected.email || '—'}</strong></div>
              <div className="sm:col-span-2"><span className="text-[#78716A]">Address:</span> <strong className="text-[#333333]">{selected.address || '—'} {selected.city || ''}</strong></div>
              <div><span className="text-[#78716A]">Total Orders:</span> <strong>{selected.totalOrders}</strong></div>
              <div><span className="text-[#78716A]">Lifetime Spend:</span> <strong className="text-[#8B1E2D]">{formatINR(selected.totalSpent)}</strong></div>
            </div>
            <div>
              <h4 className="mb-2 font-display text-sm font-bold text-[#333333]">Order History</h4>
              {selectedOrders.length === 0 ? (
                <p className="text-[#78716A]">No orders found.</p>
              ) : (
                <div className="divide-y divide-[#F0EAE1] rounded-2xl border border-[#E5DED4]">
                  {selectedOrders.map((o) => (
                    <div key={o.orderId} className="flex items-center justify-between p-3">
                      <div>
                        <div className="font-semibold text-[#333333]">{o.orderId}</div>
                        <div className="text-[10px] text-[#78716A]">{new Date(o.createdAt || o.placedAt || '').toLocaleString('en-IN')}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#333333]">{formatINR(o.total)}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[o.status] || 'bg-stone-100'}`}>
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
};
