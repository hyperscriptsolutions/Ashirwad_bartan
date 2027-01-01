'use client';
import React, { useEffect, useState } from 'react';
import { Check, FileText, MessageSquareQuote, Plus, Save, Star, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api, getAdminToken } from '../../lib/api';

interface ReviewRow {
  _id?: string;
  id?: string;
  productName?: string;
  author: string;
  city?: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase?: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: string;
}

export const AdminReviewsContentTab: React.FC<{ mode: 'reviews' | 'content' }> = ({ mode }) => {
  const { customReviews, storeSettings, updateStoreSettings, apiConnected, showToast } = useStore();
  const [liveReviews, setLiveReviews] = useState<ReviewRow[] | null>(null);
  const [ratingFilter, setRatingFilter] = useState('all');

  // CMS Content State
  const [aboutUs, setAboutUs] = useState('Aashirwad Bartan & Kitchenware has proudly served Bahadurgarh & Haryana households for over 7 years with authentic stainless steel, copper, brass, cookware, and appliances.');
  const [footerText, setFooterText] = useState('Trusted local kitchenware showroom opposite Metro Pillar 848, Jhajjar Road, Bahadurgarh.');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [youtube, setYoutube] = useState('');
  const [phoneDisplay, setPhoneDisplay] = useState(storeSettings.phoneDisplay);
  const [whatsappNumber, setWhatsappNumber] = useState(storeSettings.whatsappNumber);
  const [faqs, setFaqs] = useState<{ q: string; a: string }[]>([
    { q: 'Do you provide GST invoices?', a: 'Yes, every order includes a GST invoice (GSTIN: 06ABUFA2325H1ZG).' },
    { q: 'What is your return & refund policy?', a: 'Defective or wrong products only with mandatory Open-Box Video within 24 hours of delivery.' },
  ]);
  const [privacyPolicy, setPrivacyPolicy] = useState('');
  const [termsPolicy, setTermsPolicy] = useState('');
  const [shippingPolicy, setShippingPolicy] = useState('');
  const [returnsPolicy, setReturnsPolicy] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!apiConnected || !getAdminToken()) return;
    if (mode === 'reviews') {
      api
        .get<{ reviews: ReviewRow[] }>('/admin/reviews')
        .then((d) => setLiveReviews(d.reviews))
        .catch(() => setLiveReviews(null));
    } else {
      api
        .get<{
          content?: {
            aboutUs?: string;
            footerText?: string;
            socials?: { instagram?: string; facebook?: string; youtube?: string };
            faqs?: { q: string; a: string }[];
            policies?: { privacy?: string; terms?: string; shipping?: string; returns?: string };
          };
        }>('/admin/content')
        .then((d) => {
          const c = d.content;
          if (!c) return;
          if (c.aboutUs) setAboutUs(c.aboutUs);
          if (c.footerText) setFooterText(c.footerText);
          if (c.socials) {
            setInstagram(c.socials.instagram || '');
            setFacebook(c.socials.facebook || '');
            setYoutube(c.socials.youtube || '');
          }
          if (Array.isArray(c.faqs) && c.faqs.length) setFaqs(c.faqs);
          if (c.policies) {
            setPrivacyPolicy(c.policies.privacy || '');
            setTermsPolicy(c.policies.terms || '');
            setShippingPolicy(c.policies.shipping || '');
            setReturnsPolicy(c.policies.returns || '');
          }
        })
        .catch(() => {});
    }
  }, [mode, apiConnected]);

  if (mode === 'reviews') {
    const fallback: ReviewRow[] = Object.entries(customReviews).flatMap(([prodId, list]) =>
      list.map((r) => ({
        id: r.id,
        productName: prodId,
        author: r.author,
        city: r.city,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        verifiedPurchase: r.verified,
        status: 'approved' as const,
      }))
    );
    const rows = (liveReviews || fallback).filter((r) => ratingFilter === 'all' || String(r.rating) === ratingFilter);

    const setStatus = async (r: ReviewRow, status: 'approved' | 'rejected') => {
      if (!r._id || !apiConnected) {
        showToast('Connect MongoDB backend to moderate review status.');
        return;
      }
      await api.put(`/admin/reviews/${r._id}/status`, { status });
      setLiveReviews((prev) => (prev ? prev.map((x) => (x._id === r._id ? { ...x, status } : x)) : prev));
      showToast(`Review marked ${status}`);
    };

    const removeReview = async (r: ReviewRow) => {
      if (!r._id || !apiConnected) {
        showToast('Connect MongoDB backend to delete reviews.');
        return;
      }
      await api.del(`/admin/reviews/${r._id}`);
      setLiveReviews((prev) => (prev ? prev.filter((x) => x._id !== r._id) : prev));
      showToast('Review deleted');
    };

    return (
      <div className="rounded-3xl border border-[#E5DED4] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#333333]">
              <MessageSquareQuote className="h-5 w-5 text-[#8B1E2D]" /> Reviews & Ratings Moderation
            </h2>
            <p className="text-xs text-[#78716A]">Approve verified reviews to publish them on the live storefront.</p>
          </div>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="h-9 rounded-full border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs"
          >
            <option value="all">All Ratings</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={String(n)}>{n} Stars</option>
            ))}
          </select>
        </div>

        {rows.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#78716A]">No customer reviews waiting for moderation yet.</p>
        ) : (
          <div className="space-y-3">
            {rows.map((r) => (
              <div key={r._id || r.id} className="rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/50 p-4 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-[#333333]">{r.author}</strong>
                      {r.city && <span className="text-[#78716A]">({r.city})</span>}
                      <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {r.rating}/5
                      </span>
                      {r.verifiedPurchase && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Verified Purchase</span>
                      )}
                    </div>
                    {r.productName && <div className="mt-0.5 text-[11px] text-[#78716A]">Product: {r.productName}</div>}
                    {r.title && <div className="mt-1 font-semibold text-[#333333]">{r.title}</div>}
                    <p className="mt-1 text-[#5C5550]">{r.comment}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${r.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : r.status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                      {r.status}
                    </span>
                    <button type="button" onClick={() => void setStatus(r, 'approved')} className="cursor-pointer rounded-full bg-emerald-600 p-1.5 text-white hover:bg-emerald-700" aria-label="Approve">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => void setStatus(r, 'rejected')} className="cursor-pointer rounded-full bg-amber-600 p-1.5 text-white hover:bg-amber-700" aria-label="Reject">
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => void removeReview(r)} className="cursor-pointer rounded-full bg-rose-600 p-1.5 text-white hover:bg-rose-700" aria-label="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      updateStoreSettings({ phoneDisplay, whatsappNumber });
      if (apiConnected && getAdminToken()) {
        await api.put('/admin/content', {
          aboutUs,
          footerText,
          socials: { instagram, facebook, youtube },
          faqs,
          policies: { privacy: privacyPolicy, terms: termsPolicy, shipping: shippingPolicy, returns: returnsPolicy },
          settings: {
            ...storeSettings,
            phoneDisplay,
            whatsappNumber,
          },
        });
      }
      showToast('Website CMS content & policies saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save CMS content');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveContent} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border border-[#E5DED4] bg-white p-5">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#333333]">
            <FileText className="h-5 w-5 text-[#8B1E2D]" /> Website Content CMS
          </h2>
          <p className="text-xs text-[#78716A]">Manage About Us, Contact, FAQs, Footer, Social Links & Legal Policies without editing code.</p>
        </div>
        <button type="submit" disabled={saving} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E2D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6F1623] disabled:opacity-60">
          <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Publish Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-3xl border border-[#E5DED4] bg-white p-5 text-xs">
          <h3 className="font-display text-sm font-bold text-[#333333]">Brand Story & Contact</h3>
          <div>
            <label className="mb-1 block font-semibold">About Us Copy</label>
            <textarea rows={4} value={aboutUs} onChange={(e) => setAboutUs(e.target.value)} className="w-full rounded-xl border border-[#D8D0C5] p-3 focus:border-[#8B1E2D] focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Footer Description</label>
            <textarea rows={2} value={footerText} onChange={(e) => setFooterText(e.target.value)} className="w-full rounded-xl border border-[#D8D0C5] p-3 focus:border-[#8B1E2D] focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">Phone Display</label>
              <input value={phoneDisplay} onChange={(e) => setPhoneDisplay(e.target.value)} className="h-9 w-full rounded-xl border border-[#D8D0C5] px-3" />
            </div>
            <div>
              <label className="mb-1 block font-semibold">WhatsApp Number</label>
              <input value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} className="h-9 w-full rounded-xl border border-[#D8D0C5] px-3" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="Instagram URL" className="h-9 rounded-xl border border-[#D8D0C5] px-3" />
            <input value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="Facebook URL" className="h-9 rounded-xl border border-[#D8D0C5] px-3" />
            <input value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="YouTube URL" className="h-9 rounded-xl border border-[#D8D0C5] px-3" />
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-[#E5DED4] bg-white p-5 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#333333]">FAQs Manager</h3>
            <button type="button" onClick={() => setFaqs([...faqs, { q: '', a: '' }])} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F6EAEC] px-3 py-1 font-semibold text-[#8B1E2D]">
              <Plus className="h-3.5 w-3.5" /> Add FAQ
            </button>
          </div>
          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {faqs.map((f, idx) => (
              <div key={idx} className="space-y-1.5 rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/50 p-3">
                <div className="flex items-center gap-2">
                  <input value={f.q} onChange={(e) => setFaqs(faqs.map((x, i) => (i === idx ? { ...x, q: e.target.value } : x)))} placeholder="Question" className="h-8 flex-1 rounded-lg border border-[#D8D0C5] bg-white px-2.5 font-semibold" />
                  <button type="button" onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))} className="cursor-pointer text-rose-700" aria-label="Remove FAQ">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea rows={2} value={f.a} onChange={(e) => setFaqs(faqs.map((x, i) => (i === idx ? { ...x, a: e.target.value } : x)))} placeholder="Answer" className="w-full rounded-lg border border-[#D8D0C5] bg-white p-2" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-[#E5DED4] bg-white p-5 text-xs md:grid-cols-2">
        <div>
          <label className="mb-1 block font-semibold">Privacy Policy</label>
          <textarea rows={3} value={privacyPolicy} onChange={(e) => setPrivacyPolicy(e.target.value)} placeholder="Leave blank to keep default site policy..." className="w-full rounded-xl border border-[#D8D0C5] p-2.5" />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Terms & Conditions</label>
          <textarea rows={3} value={termsPolicy} onChange={(e) => setTermsPolicy(e.target.value)} placeholder="Leave blank to keep default site policy..." className="w-full rounded-xl border border-[#D8D0C5] p-2.5" />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Shipping Policy</label>
          <textarea rows={3} value={shippingPolicy} onChange={(e) => setShippingPolicy(e.target.value)} placeholder="Leave blank to keep default site policy..." className="w-full rounded-xl border border-[#D8D0C5] p-2.5" />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Return & Refund Policy</label>
          <textarea rows={3} value={returnsPolicy} onChange={(e) => setReturnsPolicy(e.target.value)} placeholder="Open-box video & 24-hr reporting window..." className="w-full rounded-xl border border-[#D8D0C5] p-2.5" />
        </div>
      </div>
    </form>
  );
};
