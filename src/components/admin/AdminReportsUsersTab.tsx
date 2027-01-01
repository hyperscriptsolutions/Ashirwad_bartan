'use client';
import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  DatabaseBackup,
  Download,
  IndianRupee,
  Printer,
  Shield,
  Store,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ALL_ADMIN_MODULES, api, getAdminToken } from '../../lib/api';
import { AdminRole } from '../../types/store';
import { formatINR } from '../../utils/format';
import { AdminModal, KpiCard, exportRowsToCSV } from './adminShared';

const ROLES: { value: AdminRole; label: string }[] = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'store_manager', label: 'Store Manager' },
  { value: 'order_manager', label: 'Order Manager' },
  { value: 'inventory_manager', label: 'Inventory Manager' },
  { value: 'content_manager', label: 'Content Manager' },
];

interface AdminUserRow {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: AdminRole;
  permissions: string[];
  isActive: boolean;
  lastLoginAt?: string;
}

interface ActivityLogRow {
  _id?: string;
  adminName: string;
  action: string;
  module: string;
  details?: string;
  createdAt: string;
}

export const AdminReportsUsersTab: React.FC<{ mode: 'reports' | 'users' }> = ({ mode }) => {
  const { allProducts, orders, apiConnected, showToast } = useStore();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<ActivityLogRow[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uPassword, setUPassword] = useState('');
  const [uRole, setURole] = useState<AdminRole>('store_manager');
  const [uPerms, setUPerms] = useState<string[]>(['overview', 'products', 'orders', 'inventory']);

  const loadUsers = async () => {
    if (!apiConnected || !getAdminToken()) return;
    try {
      const [uRes, lRes] = await Promise.all([
        api.get<{ users: AdminUserRow[] }>('/admin/users'),
        api.get<{ logs: ActivityLogRow[] }>('/admin/activity-logs'),
      ]);
      setUsers(uRes.users || []);
      setLogs(lRes.logs || []);
    } catch {
      // non-super-admin or offline
    }
  };

  useEffect(() => {
    if (mode === 'users') void loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, apiConnected]);

  if (mode === 'reports') {
    const valid = orders.filter((o) => !['Cancelled', 'Refunded'].includes(o.status || ''));
    const walkIn = valid.filter((o) => o.orderType === 'walk-in');
    const cancelled = orders.filter((o) => o.status === 'Cancelled');
    const totalRev = valid.reduce((s, o) => s + o.total, 0);
    const walkInRev = walkIn.reduce((s, o) => s + o.total, 0);
    const totalGst = valid.reduce((s, o) => s + (o.gstAmount || 0), 0);
    const totalDiscounts = valid.reduce((s, o) => s + (o.discount || 0), 0);
    const invValue = allProducts.reduce((s, p) => s + p.price * (p.stockQty ?? 25), 0);

    const exportOrders = () =>
      exportRowsToCSV(
        'aashirwad-sales-report.csv',
        orders.map((o) => ({
          OrderID: o.orderId,
          Type: o.orderType || 'online',
          Date: o.placedAt,
          Customer: o.customerName,
          Phone: o.phone,
          Status: o.status || 'Pending',
          Payment: o.paymentMethod,
          Subtotal: o.subtotal,
          Discount: o.discount,
          GST: o.gstAmount || 0,
          Shipping: o.deliveryFee,
          Total: o.total,
        }))
      );

    const exportInventory = () =>
      exportRowsToCSV(
        'aashirwad-inventory-valuation.csv',
        allProducts.map((p) => ({
          Name: p.name,
          Brand: p.brand,
          Category: p.category,
          Price: p.price,
          MRP: p.mrp,
          GSTPercent: p.gstPercent ?? 12,
          StockQty: p.stockQty ?? 25,
          Valuation: p.price * (p.stockQty ?? 25),
        }))
      );

    const exportGst = () =>
      exportRowsToCSV(
        'aashirwad-gst-report.csv',
        valid.map((o) => ({
          InvoiceNo: o.orderId,
          Date: o.placedAt,
          Customer: o.customerName,
          TaxableValue: o.subtotal - o.discount,
          GSTAmount: o.gstAmount || 0,
          InvoiceTotal: o.total,
        }))
      );

    const downloadDbBackup = async () => {
      if (!apiConnected || !getAdminToken()) {
        const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), products: allProducts, orders }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aashirwad-local-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Downloaded local JSON backup');
        return;
      }
      try {
        await api.downloadFile('/admin/backup', `aashirwad-mongodb-backup-${new Date().toISOString().slice(0, 10)}.json`);
        showToast('MongoDB JSON backup downloaded');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Backup download failed');
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E5DED4] bg-white p-5">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#333333]">
              <BarChart3 className="h-5 w-5 text-[#8B1E2D]" /> Reports, Analytics & Backup
            </h2>
            <p className="text-xs text-[#78716A]">Export sales, GST, walk-in, cancellation, and inventory reports as Excel/CSV or printable PDF.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#8B1E2D] px-4 py-2 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F6EAEC]">
              <Printer className="h-3.5 w-3.5" /> Print / PDF Report
            </button>
            <button type="button" onClick={() => void downloadDbBackup()} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#333333] px-4 py-2 text-xs font-semibold text-white hover:bg-black">
              <DatabaseBackup className="h-3.5 w-3.5" /> DB Backup (JSON)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <KpiCard label="Total Net Revenue" value={formatINR(totalRev)} icon={<IndianRupee className="h-4 w-4" />} tone="burgundy" />
          <KpiCard label="Walk-in POS Revenue" value={formatINR(walkInRev)} icon={<Store className="h-4 w-4" />} tone="success" />
          <KpiCard label="GST Collected" value={formatINR(totalGst)} icon={<BarChart3 className="h-4 w-4" />} />
          <KpiCard label="Total Discounts Given" value={formatINR(totalDiscounts)} icon={<IndianRupee className="h-4 w-4" />} />
          <KpiCard label="Cancelled Orders" value={cancelled.length} icon={<BarChart3 className="h-4 w-4" />} tone={cancelled.length > 0 ? 'danger' : 'default'} />
          <KpiCard label="Stock Valuation" value={formatINR(invValue)} icon={<Store className="h-4 w-4" />} tone="burgundy" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { title: 'Sales & Orders Report', desc: 'Online + Walk-in sales breakdown', action: exportOrders },
            { title: 'GST Invoice Report', desc: 'Taxable value & GST collected', action: exportGst },
            { title: 'Inventory Valuation', desc: 'Stock qty, MRP & selling value', action: exportInventory },
          ].map((card) => (
            <div key={card.title} className="flex flex-col justify-between rounded-2xl border border-[#E5DED4] bg-white p-4">
              <div>
                <h3 className="font-display text-sm font-bold text-[#333333]">{card.title}</h3>
                <p className="mt-0.5 text-xs text-[#78716A]">{card.desc}</p>
              </div>
              <button type="button" onClick={card.action} className="mt-4 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#F6EAEC] px-4 py-2 text-xs font-semibold text-[#8B1E2D] hover:bg-[#8B1E2D] hover:text-white">
                <Download className="h-3.5 w-3.5" /> Export Excel / CSV
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiConnected || !getAdminToken()) {
      showToast('Connect MongoDB server to manage RBAC admin users.');
      return;
    }
    try {
      await api.post('/admin/users', { name: uName, email: uEmail, phone: uPhone, password: uPassword, role: uRole, permissions: uPerms });
      showToast(`Created admin account for ${uName}`);
      setModalOpen(false);
      setUName(''); setUEmail(''); setUPhone(''); setUPassword('');
      await loadUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create admin user');
    }
  };

  const handleDeleteUser = async (u: AdminUserRow) => {
    if (!window.confirm(`Delete admin account ${u.email}?`)) return;
    try {
      await api.del(`/admin/users/${u._id}`);
      showToast('Admin account deleted');
      await loadUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete user');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#333333]">
              <Shield className="h-5 w-5 text-[#8B1E2D]" /> Admin Users & Role Permissions (RBAC)
            </h2>
            <p className="text-xs text-[#78716A]">Only Super Admin can create accounts, assign roles, and view audit logs.</p>
          </div>
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E2D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6F1623]">
            <UserPlus className="h-3.5 w-3.5" /> Add Admin User
          </button>
        </div>

        {!apiConnected ? (
          <div className="rounded-2xl border border-dashed border-[#D8D0C5] bg-[#F8F5F0] p-6 text-center text-xs text-[#78716A]">
            Multi-user RBAC accounts, login history, and audit logs require the live MongoDB backend (`server/.env` with `MONGODB_URI`).
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DED4] text-[#78716A]">
                  <th className="py-2">Name</th>
                  <th className="py-2">Email / Phone</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Last Login</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1]">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 font-semibold text-[#333333]">{u.name}</td>
                    <td className="py-3 text-[#5C5550]">{u.email} {u.phone ? `· ${u.phone}` : ''}</td>
                    <td className="py-3"><span className="rounded-full bg-[#F6EAEC] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#8B1E2D]">{u.role.replace('_', ' ')}</span></td>
                    <td className="py-3 text-[#78716A]">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('en-IN') : 'Never'}</td>
                    <td className="py-3 text-right">
                      <button type="button" onClick={() => void handleDeleteUser(u)} className="cursor-pointer rounded-full p-1.5 text-rose-700 hover:bg-rose-50" aria-label="Delete user">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {apiConnected && (
        <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
          <h3 className="mb-3 font-display text-base font-bold text-[#333333]">Admin Activity Logs</h3>
          {logs.length === 0 ? (
            <p className="py-4 text-xs text-[#78716A]">No logged activity yet.</p>
          ) : (
            <div className="max-h-72 overflow-y-auto divide-y divide-[#F0EAE1] text-xs">
              {logs.map((l, i) => (
                <div key={l._id || i} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <strong className="text-[#333333]">{l.adminName}</strong>{' '}
                    <span className="font-semibold text-[#8B1E2D]">{l.action}</span>{' '}
                    <span className="text-[#78716A]">({l.module})</span>
                    {l.details && <span className="ml-2 text-[#5C5550]">— {l.details}</span>}
                  </div>
                  <span className="text-[10px] text-[#78716A]">{new Date(l.createdAt).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <AdminModal open={modalOpen} title="Create Staff Admin Account" onClose={() => setModalOpen(false)} maxWidthClass="max-w-lg">
        <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
          <input required value={uName} onChange={(e) => setUName(e.target.value)} placeholder="Full Name" className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3" />
          <input required type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} placeholder="Email Address" className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3" />
          <input value={uPhone} onChange={(e) => setUPhone(e.target.value)} placeholder="Phone Number" className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3" />
          <input required type="password" minLength={8} value={uPassword} onChange={(e) => setUPassword(e.target.value)} placeholder="Strong Password (min 8 chars)" className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3" />
          <select value={uRole} onChange={(e) => setURole(e.target.value as AdminRole)} className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3">
            {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <div className="rounded-xl border border-[#E5DED4] bg-[#F8F5F0] p-3">
            <div className="mb-2 font-semibold text-[#333333]">Module Permissions</div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {ALL_ADMIN_MODULES.map((mod) => (
                <label key={mod} className="flex cursor-pointer items-center gap-1.5 capitalize">
                  <input
                    type="checkbox"
                    checked={uPerms.includes(mod)}
                    onChange={() => setUPerms((prev) => (prev.includes(mod) ? prev.filter((x) => x !== mod) : [...prev, mod]))}
                    className="accent-[#8B1E2D]"
                  />
                  {mod.replace('_', ' ')}
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="w-full cursor-pointer rounded-full bg-[#8B1E2D] py-2.5 text-sm font-semibold text-white hover:bg-[#6F1623]">
            Create Account
          </button>
        </form>
      </AdminModal>
    </div>
  );
};
