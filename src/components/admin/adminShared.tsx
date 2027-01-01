'use client';
import React from 'react';
import { X } from 'lucide-react';
import { OrderStatus } from '../../types/store';

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Returned',
  'Refunded',
];

export const STATUS_COLORS: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  Processing: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Packed: 'bg-violet-50 text-violet-800 border-violet-200',
  Shipped: 'bg-blue-50 text-blue-800 border-blue-200',
  Dispatched: 'bg-blue-50 text-blue-800 border-blue-200',
  'Out for Delivery': 'bg-cyan-50 text-cyan-800 border-cyan-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
  Returned: 'bg-orange-50 text-orange-800 border-orange-200',
  Refunded: 'bg-stone-100 text-stone-700 border-stone-300',
};

export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  icon: React.ReactNode;
  sub?: string;
  tone?: 'default' | 'burgundy' | 'warning' | 'danger' | 'success';
}> = ({ label, value, icon, sub, tone = 'default' }) => {
  const valueTone =
    tone === 'burgundy'
      ? 'text-[#8B1E2D]'
      : tone === 'warning'
        ? 'text-amber-700'
        : tone === 'danger'
          ? 'text-rose-700'
          : tone === 'success'
            ? 'text-emerald-700'
            : 'text-[#333333]';
  return (
    <div className="rounded-2xl border border-[#E5DED4] bg-white p-4 shadow-[0_2px_10px_rgba(51,51,51,0.03)]">
      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#78716A]">
        <span className="truncate">{label}</span>
        <span className="text-[#8B1E2D]">{icon}</span>
      </div>
      <div className={`mt-2 font-display text-2xl font-bold ${valueTone}`}>{value}</div>
      {sub && <p className="mt-0.5 truncate text-[11px] text-[#78716A]">{sub}</p>}
    </div>
  );
};

export const AdminModal: React.FC<{
  open: boolean;
  title: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({ open, title, onClose, maxWidthClass = 'max-w-2xl', children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
      <div
        className={`flex max-h-[90vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-3xl border border-[#E5DED4] bg-white shadow-2xl`}
      >
        <div className="flex items-center justify-between border-b border-[#E5DED4] bg-[#F8F5F0] px-6 py-4">
          <h3 className="font-display text-lg font-bold text-[#333333]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-white text-[#333333] hover:bg-[#F6EAEC] hover:text-[#8B1E2D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
};

export function exportRowsToCSV(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [
    headers.map(esc).join(','),
    ...rows.map((r) => headers.map((h) => esc(r[h])).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
