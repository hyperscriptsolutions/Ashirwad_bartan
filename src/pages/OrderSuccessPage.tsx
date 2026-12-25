import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BUSINESS_CONFIG } from '../config/business';
import { formatINR } from '../utils/format';
import { updatePageSEO } from '../utils/seo';

export const OrderSuccessPage: React.FC = () => {
  const [params] = useSearchParams();
  const { orders } = useStore();
  const id = params.get('id');
  const order = orders.find((o) => o.orderId === id) || orders[0];

  useEffect(() => {
    updatePageSEO({
      title: `Order Confirmed | ${BUSINESS_CONFIG.shortName}`,
      description: 'Your Aashirwad Bartan and Kitchenware order has been confirmed.',
      path: '/order-success',
    });
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:py-20">
      <div className="rounded-3xl border border-[#EAE5DC] bg-white p-7 text-center shadow-xs sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF2EE] text-[#2F5D4A]">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-medium text-[#1F1C18]">
          Thank you for your order!
        </h1>
        <p className="mt-2 text-sm text-[#5C554C]">
          We’ve reserved your cookware at {BUSINESS_CONFIG.name}. A confirmation summary is ready below.
        </p>

        {order && (
          <div className="mt-8 rounded-2xl border border-[#EAE5DC] bg-[#FAF9F6] p-5 text-left text-sm">
            <div className="flex flex-wrap justify-between gap-2 border-b border-[#E4DFD6] pb-3">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#787065] uppercase">Order ID</p>
                <p className="font-bold text-[#1F1C18]">{order.orderId}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold tracking-wider text-[#787065] uppercase">Placed</p>
                <p className="font-medium text-[#1F1C18]">{order.placedAt}</p>
              </div>
            </div>

            <ul className="my-4 space-y-2">
              {order.items.map((item) => (
                <li key={`${item.name}-${item.variantLabel}`} className="flex justify-between gap-2">
                  <span className="text-[#5C554C]">
                    {item.name} ({item.variantLabel}) × {item.quantity}
                  </span>
                  <span className="font-semibold text-[#1F1C18]">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-1 border-t border-[#E4DFD6] pt-3 text-xs text-[#5C554C]">
              <div className="flex justify-between text-sm font-bold text-[#1F1C18]">
                <span>Total</span>
                <span>{formatINR(order.total)}</span>
              </div>
              <p className="pt-2"><strong>Payment:</strong> {order.paymentDetail}</p>
              <p>
                <strong>{order.deliveryMethod === 'pickup' ? 'Pickup Store' : 'Deliver To'}:</strong>{' '}
                {order.address}, {order.city} – {order.pincode}
              </p>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#E4DFD6] px-5 text-xs font-semibold text-[#1F1C18] hover:bg-[#F3F0EA]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print Receipt
          </button>
          {order && (
            <a
              href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(`Hi Aashirwad Bartan, I placed order ${order.orderId} for ${formatINR(order.total)}. Please share dispatch updates.`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2F5D4A] px-5 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Get WhatsApp Updates
            </a>
          )}
          <Link
            to="/shop"
            className="inline-flex h-11 items-center rounded-full bg-[#1F1C18] px-6 text-xs font-semibold text-white hover:bg-[#944F29]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};
