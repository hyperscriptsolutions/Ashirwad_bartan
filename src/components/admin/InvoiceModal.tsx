'use client';
import React from 'react';
import { Printer } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { OrderRecord } from '../../types/store';
import { formatINR } from '../../utils/format';
import { AdminModal } from './adminShared';

export const InvoiceModal: React.FC<{ order: OrderRecord | null; onClose: () => void }> = ({ order, onClose }) => {
  if (!order) return null;
  const gst = order.gstAmount ?? Math.round((order.subtotal - order.discount) * 0.12);
  const taxable = Math.max(0, order.subtotal - order.discount - gst);

  return (
    <AdminModal open={Boolean(order)} title={`Tax Invoice — ${order.orderId}`} onClose={onClose} maxWidthClass="max-w-2xl">
      <div className="space-y-4 text-xs text-[#333333]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DED4] pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#8B1E2D]">{BUSINESS_CONFIG.name}</h2>
            <p className="text-[11px] text-[#5C5550]">{BUSINESS_CONFIG.fullAddress}</p>
            <p className="text-[11px] text-[#5C5550]">Phone: {BUSINESS_CONFIG.phoneDisplay} · Email: {BUSINESS_CONFIG.email}</p>
            <p className="mt-1 text-[11px] font-semibold">GSTIN: {BUSINESS_CONFIG.gstNumber}</p>
          </div>
          <div className="text-right">
            <div className="font-bold uppercase text-[#8B1E2D]">Tax Invoice</div>
            <div><strong>Invoice #:</strong> {order.orderId}</div>
            <div><strong>Date:</strong> {new Date(order.placedAt).toLocaleString('en-IN')}</div>
            <div><strong>Type:</strong> {order.orderType === 'walk-in' ? 'Walk-in POS' : 'Online Order'}</div>
            <div><strong>Payment:</strong> {order.paymentMethod.toUpperCase()} ({order.paymentStatus || 'pending'})</div>
          </div>
        </div>

        <div className="rounded-xl bg-[#F8F5F0] p-3">
          <div className="text-[10px] font-bold uppercase text-[#78716A]">Bill To</div>
          <div className="mt-0.5 font-semibold">{order.customerName}</div>
          <div>Phone: {order.phone} {order.email ? `· ${order.email}` : ''}</div>
          <div>{order.address} {order.city} {order.pincode}</div>
        </div>

        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-y border-[#E5DED4] bg-[#F8F5F0]">
              <th className="p-2">Item</th>
              <th className="p-2">Variant</th>
              <th className="p-2 text-center">Qty</th>
              <th className="p-2 text-right">Rate</th>
              <th className="p-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EAE1]">
            {order.items.map((it, idx) => (
              <tr key={idx}>
                <td className="p-2 font-medium">{it.name}</td>
                <td className="p-2 text-[#5C5550]">{it.variantLabel}</td>
                <td className="p-2 text-center">{it.quantity}</td>
                <td className="p-2 text-right">{formatINR(it.price)}</td>
                <td className="p-2 text-right font-semibold">{formatINR(it.price * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs space-y-1 border-t border-[#E5DED4] pt-3 text-xs">
          <div className="flex justify-between"><span>Subtotal:</span><span>{formatINR(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount:</span><span>-{formatINR(order.discount)}</span></div>}
          <div className="flex justify-between text-[#78716A]"><span>Taxable Value (est.):</span><span>{formatINR(taxable)}</span></div>
          <div className="flex justify-between text-[#78716A]"><span>GST (incl.):</span><span>{formatINR(gst)}</span></div>
          <div className="flex justify-between"><span>Shipping:</span><span>{order.deliveryFee === 0 ? 'Free' : formatINR(order.deliveryFee)}</span></div>
          <div className="flex justify-between border-t border-[#E5DED4] pt-2 text-sm font-bold text-[#8B1E2D]">
            <span>Grand Total:</span><span>{formatINR(order.total)}</span>
          </div>
        </div>

        <p className="border-t border-dashed border-[#D8D0C5] pt-3 text-[10px] text-[#78716A]">
          Note: Returns/exchanges apply only for defective or wrong items with a continuous Open-Box Video reported within 24 hrs of delivery. Subject to Bahadurgarh jurisdiction.
        </p>

        <div className="flex justify-end gap-2 pt-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E2D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6F1623]"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF Invoice
          </button>
        </div>
      </div>
    </AdminModal>
  );
};
