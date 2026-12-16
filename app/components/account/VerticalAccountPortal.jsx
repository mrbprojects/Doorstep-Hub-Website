'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, CheckCircle2, FileText, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

export function VerticalAccountPortal({ verticalKey, title, subtitle, exploreHref, actions = ['Reschedule', 'Cancel'] }) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${PRO_API_BASE}/public/professional/${verticalKey}/my-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setItems(Array.isArray(json?.data) ? json.data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [token, verticalKey]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (itemId, actionLabel) => {
    const map = {
      Reschedule: 'reschedule',
      Cancel: 'cancel',
      'Raise Complaint': 'complaint',
      'Submit Notice': 'notice',
      'Request Checkout': 'notice',
    };
    const action = map[actionLabel];
    if (!action || !token) return;
    setStatusMsg('');
    try {
      const res = await fetch(`${PRO_API_BASE}/public/professional/${verticalKey}/requests/${itemId}/action`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action,
          preferredSlot: action === 'reschedule' ? 'Next Available Slot' : undefined,
          note: `${actionLabel} submitted from Customer Website`,
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setStatusMsg(`${actionLabel} updated successfully.`);
        load();
      }
    } catch {}
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">{title}</h1>
          <p className="text-xs text-[#037166] font-semibold mt-0.5">{subtitle} • ₹0 Platform Fee</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/account/invoices" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-800 hover:bg-gray-50">
            <FileText className="w-4 h-4 text-[#037166]" /> My Invoices &amp; Receipts
          </Link>
          <Link href={exploreHref} className="px-4 py-2 rounded-xl bg-[#037166] text-white text-xs font-bold hover:bg-[#025950]">
            Explore &amp; Book
          </Link>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="h-40 rounded-2xl bg-white animate-pulse border border-gray-200" />
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center space-y-2">
          <Calendar className="w-8 h-8 text-[#037166] mx-auto" />
          <p className="font-bold text-gray-900">No bookings or requests yet</p>
          <p className="text-xs text-gray-500">Book directly with verified partners at 0% commission and ₹0 customer fee.</p>
          <Link href={exploreHref} className="inline-block mt-2 px-4 py-2 rounded-xl bg-[#037166] text-white text-xs font-bold">Browse {title.replace('My ', '')}</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item._id} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-extrabold text-gray-900">{item.providerName || item.referenceNumber}</p>
                  <p className="text-xs text-gray-500">Ref: <span className="font-mono font-bold">{item.referenceNumber}</span> • {item.customerName} • Platform Fee: ₹{item.platformFee ?? 0}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#037166]/10 text-[#037166] uppercase">
                  {item.status || 'requested'}
                </span>
              </div>
              {item.details && (
                <div className="text-xs text-gray-600 bg-gray-50 rounded-xl p-3 flex flex-wrap gap-3">
                  {Object.entries(item.details).slice(0, 6).map(([k, v]) => (
                    <span key={k}><strong className="capitalize">{k}:</strong> {typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                {actions.map((act) => (
                  <button
                    key={act}
                    type="button"
                    onClick={() => handleAction(item._id, act)}
                    className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
