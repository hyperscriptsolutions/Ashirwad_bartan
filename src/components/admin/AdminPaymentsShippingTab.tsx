'use client';
import React, { useEffect, useState } from 'react';
import { CreditCard, Plus, Save, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api, getAdminToken } from '../../lib/api';
import { formatINR } from '../../utils/format';
import { KpiCard } from './adminShared';

interface PaymentTxn {
  _id?: string;
  transactionId: string;
  orderId: string;
  customerName: string;
  phone: string;
  amount: number;
  method: string;
  gateway: string;
  status: string;
  verifiedOnServer?: boolean;
  createdAt: string;
}

export const AdminPaymentsShippingTab: React.FC<{ mode: 'payments' | 'shipping' }> = ({ mode }) => {
  const { orders, storeSettings, updateStoreSettings, apiConnected, showToast } = useStore();
  const [liveTxns, setLiveTxns] = useState<PaymentTxn[] | null>(null);
  const [payFilter, setPayFilter] = useState<'all' | 'paid' | 'pending' | 'failed' | 'refunded'>('all');

  // Shipping config
  const [freeThreshold, setFreeThreshold] = useState(String(storeSettings.freeDeliveryThreshold));
  const [deliveryFee, setDeliveryFee] = useState(String(storeSettings.standardDeliveryFee));
  const [expressPromise, setExpressPromise] = useState(storeSettings.expressPromise);
  const [defaultCourier, setDefaultCourier] = useState('Delhivery / Local Bahadurgarh Dispatch');
  const [codEnabled, setCodEnabled] = useState(true);
  const [pincodes, setPincodes] = useState<string[]>(['124507', '110041', '110043', '124501']);
  const [pinInput, setPinInput] = useState('');

  useEffect(() => {
    if (!apiConnected || !getAdminToken()) return;
    if (mode === 'payments') {
      api
        .get<{ transactions: PaymentTxn[] }>('/admin/payments')
        .then((d) => setLiveTxns(d.transactions))
        .catch(() => setLiveTxns(null));
    } else {
      api
        .get<{ content?: { shippingConfig?: { defaultCourier?: string; serviceablePincodes?: string[]; codEnabled?: boolean } } }>('/admin/content')
        .then((d) => {
          const sc = d.content?.shippingConfig;
          if (sc) {
            if (sc.defaultCourier) setDefaultCourier(sc.defaultCourier);
            if (Array.isArray(sc.serviceablePincodes)) setPincodes(sc.serviceablePincodes);
            if (typeof sc.codEnabled === 'boolean') setCodEnabled(sc.codEnabled);
          }
        })
        .catch(() => {});
    }
  }, [mode, apiConnected]);

  if (mode === 'payments') {
    const txns: PaymentTxn[] =
      liveTxns ||
      orders.map((o) => ({
        transactionId: o.paymentTransactionId || `LOCAL-${o.orderId}`,
        orderId: o.orderId,
        customerName: o.customerName,
        phone: o.phone,
        amount: o.total,
        method: o.paymentMethod,
        gateway: o.paymentMethod === 'cod' ? 'cod' : 'client_record',
        status: o.paymentStatus || (o.paymentMethod === 'cod' ? 'pending' : 'paid'),
        verifiedOnServer: false,
        createdAt: o.placedAt,
      }));
    const filtered = txns.filter((t) => payFilter === 'all' || t.status === payFilter);
    const paidSum = txns.filter((t) => t.status === 'paid').reduce((s, t) => s + t.amount, 0);
    const pendingSum = txns.filter((t) => t.status === 'pending').reduce((s, t) => s + t.amount, 0);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard label="Successful Payments" value={formatINR(paidSum)} icon={<CreditCard className="h-4 w-4" />} tone="success" />
          <KpiCard label="Pending / COD" value={formatINR(pendingSum)} icon={<CreditCard className="h-4 w-4" />} tone="warning" />
          <KpiCard label="Total Transactions" value={txns.length} icon={<ShieldCheck className="h-4 w-4" />} tone="burgundy" />
        </div>

        <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#333333]">Payments Ledger</h3>
              <p className="text-[11px] text-[#78716A]">Razorpay payments are HMAC-SHA256 verified on the backend & webhook-protected against duplicate deductions.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'paid', 'pending', 'failed', 'refunded'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setPayFilter(f)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    payFilter === f ? 'bg-[#8B1E2D] text-white' : 'border border-[#E5DED4] text-[#5C5550]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#78716A]">No payment transactions found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5DED4] text-[#78716A]">
                    <th className="py-2.5">Transaction ID</th>
                    <th className="py-2.5">Order ID</th>
                    <th className="py-2.5">Customer</th>
                    <th className="py-2.5">Method</th>
                    <th className="py-2.5">Amount</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE1]">
                  {filtered.map((t) => (
                    <tr key={t._id || t.transactionId}>
                      <td className="py-3 font-mono text-[11px] text-[#333333]">{t.transactionId}</td>
                      <td className="py-3 font-semibold">{t.orderId}</td>
                      <td className="py-3 text-[#5C5550]">{t.customerName} ({t.phone})</td>
                      <td className="py-3 uppercase">{t.method}</td>
                      <td className="py-3 font-bold text-[#8B1E2D]">{formatINR(t.amount)}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                            t.status === 'paid'
                              ? 'bg-emerald-50 text-emerald-700'
                              : t.status === 'failed'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 text-[11px]">
                        {t.verifiedOnServer ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <ShieldCheck className="h-3.5 w-3.5" /> Server Verified
                          </span>
                        ) : (
                          <span className="text-[#78716A]">Pending / Manual</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  const saveShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    const thresholdNum = Math.max(0, Number(freeThreshold) || 0);
    const feeNum = Math.max(0, Number(deliveryFee) || 0);
    updateStoreSettings({
      freeDeliveryThreshold: thresholdNum,
      standardDeliveryFee: feeNum,
      expressPromise: expressPromise.trim(),
    });
    if (apiConnected && getAdminToken()) {
      try {
        await api.put('/admin/shipping', {
          settings: { freeDeliveryThreshold: thresholdNum, standardDeliveryFee: feeNum, expressPromise: expressPromise.trim() },
          shippingConfig: { defaultCourier, serviceablePincodes: pincodes, codEnabled },
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Saved locally; server update failed');
        return;
      }
    }
    showToast('Shipping & pincode configuration saved');
  };

  const addPincode = () => {
    const clean = pinInput.replace(/\D/g, '').slice(0, 6);
    if (clean.length !== 6) {
      showToast('Enter a valid 6-digit Indian pincode.');
      return;
    }
    if (!pincodes.includes(clean)) setPincodes([...pincodes, clean]);
    setPinInput('');
  };

  const shippedOrders = orders.filter((o) => o.trackingId || o.awbNumber || ['Shipped', 'Out for Delivery', 'Dispatched'].includes(o.status || ''));

  return (
    <div className="space-y-6">
      <form onSubmit={saveShipping} className="rounded-3xl border border-[#E5DED4] bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#333333]">
              <Truck className="h-5 w-5 text-[#8B1E2D]" /> Shipping & Pincode Serviceability
            </h2>
            <p className="text-xs text-[#78716A]">Configure delivery charges, free shipping threshold, courier partners, and serviceable pincodes.</p>
          </div>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E2D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6F1623]">
            <Save className="h-3.5 w-3.5" /> Save Shipping Settings
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#333333]">Free Shipping Above (₹)</label>
            <input type="number" min={0} value={freeThreshold} onChange={(e) => setFreeThreshold(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#8B1E2D] focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#333333]">Standard Shipping Fee (₹)</label>
            <input type="number" min={0} value={deliveryFee} onChange={(e) => setDeliveryFee(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#8B1E2D] focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#333333]">Default Courier Partner</label>
            <input type="text" value={defaultCourier} onChange={(e) => setDefaultCourier(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#8B1E2D] focus:outline-none" />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#333333]">
              <input type="checkbox" checked={codEnabled} onChange={(e) => setCodEnabled(e.target.checked)} className="h-4 w-4 accent-[#8B1E2D]" />
              Cash on Delivery (COD) Enabled
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#333333]">Express Dispatch Promise Text</label>
          <input type="text" value={expressPromise} onChange={(e) => setExpressPromise(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#8B1E2D] focus:outline-none" />
        </div>

        <div className="rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/60 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#333333]">Serviceable Pincodes ({pincodes.length})</span>
            <div className="flex gap-1.5">
              <input
                type="text"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Add 6-digit PIN"
                className="h-8 w-36 rounded-lg border border-[#D8D0C5] bg-white px-2.5 text-xs focus:border-[#8B1E2D] focus:outline-none"
              />
              <button type="button" onClick={addPincode} className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#8B1E2D] px-3 text-xs font-semibold text-white">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {pincodes.map((pin) => (
              <span key={pin} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DED4] bg-white px-3 py-1 text-xs font-semibold text-[#333333]">
                {pin}
                <button type="button" onClick={() => setPincodes(pincodes.filter((p) => p !== pin))} className="cursor-pointer text-[#78716A] hover:text-rose-700" aria-label={`Remove ${pin}`}>
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </form>

      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <h3 className="mb-3 font-display text-base font-bold text-[#333333]">Active Shipments & AWB Tracking</h3>
        {shippedOrders.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#78716A]">Add tracking IDs & AWB numbers inside the Orders tab to track active shipments here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DED4] text-[#78716A]">
                  <th className="py-2">Order ID</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Courier</th>
                  <th className="py-2">Tracking / AWB</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1]">
                {shippedOrders.map((o) => (
                  <tr key={o.orderId}>
                    <td className="py-2.5 font-semibold">{o.orderId}</td>
                    <td className="py-2.5">{o.customerName} ({o.pincode})</td>
                    <td className="py-2.5">{o.courierPartner || defaultCourier}</td>
                    <td className="py-2.5 font-mono text-[11px]">{o.awbNumber || o.trackingId || '—'}</td>
                    <td className="py-2.5 font-semibold text-[#8B1E2D]">{o.shippingStatus || o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
