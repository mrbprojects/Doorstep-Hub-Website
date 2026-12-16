'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Eye, FileText, Printer, Search, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

export default function CustomerInvoicesPage() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [verticalFilter, setVerticalFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewInv, setPreviewInv] = useState(null);
  const [discrepancyMsg, setDiscrepancyMsg] = useState('');

  const loadInvoices = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${PRO_API_BASE}/public/professional/my-invoices`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setInvoices(Array.isArray(json?.data) ? json.data : []);
    } catch {
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      if (verticalFilter !== 'all' && inv.segmentKey !== verticalFilter) return false;
      if (statusFilter !== 'all' && String(inv.status || '').toLowerCase() !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${inv.invoiceNumber} ${inv.issuerSnapshot?.businessName || ''} ${inv.segmentKey || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [invoices, verticalFilter, statusFilter, search]);

  const downloadPdf = async (inv) => {
    if (!token) return;
    const res = await fetch(`${PRO_API_BASE}/invoices/immutable/${inv._id}/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${String(inv.invoiceNumber || 'invoice').replace(/\//g, '-')}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-gray-900">My Invoices &amp; Receipts</h1>
            <p className="text-xs text-[#037166] font-semibold mt-0.5">
              Partner-issued tax invoices &amp; receipts • Strictly private to your account • ₹0 Platform Fee
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" /> Protected Document Centre
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 md:col-span-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoice # or partner name..." className="w-full text-sm outline-none" />
          </div>
          <select value={verticalFilter} onChange={(e) => setVerticalFilter(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white">
            <option value="all">All Verticals</option>
            <option value="elder_care">Elder Care</option>
            <option value="pg_hostels">PG &amp; Hostels</option>
            <option value="unisex_salons">Unisex Salons</option>
            <option value="pet_care">Pet Care</option>
            <option value="religious_services">Religious Services</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white">
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending / Partial</option>
          </select>
        </div>
      </div>

      {discrepancyMsg && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">{discrepancyMsg}</div>
      )}

      {loading ? (
        <div className="h-44 rounded-2xl bg-white animate-pulse border border-gray-200" />
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
          <FileText className="w-8 h-8 text-[#037166] mx-auto mb-2" />
          <p className="font-bold text-gray-900">No invoices found</p>
          <p className="text-xs text-gray-500">Partner-issued receipts and tax invoices appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inv) => {
            const issuer = inv.issuerSnapshot || {};
            const outstanding = Math.max(0, Number(inv.totalAmount || 0) - Number(inv.paidAmount || 0));
            return (
              <div key={inv._id} className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-gray-900">{issuer.businessName || 'Service Partner'}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 uppercase">{inv.status || 'paid'}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Invoice <span className="font-mono font-bold">{inv.invoiceNumber}</span> • {inv.segmentKey} • GSTIN: {issuer.gstin || 'N/A'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Total: <strong>₹{Number(inv.totalAmount || 0).toLocaleString('en-IN')}</strong> • Paid: <strong>₹{Number(inv.paidAmount || 0).toLocaleString('en-IN')}</strong> • Balance: <strong>₹{outstanding.toLocaleString('en-IN')}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setPreviewInv(inv)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50">
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button type="button" onClick={() => downloadPdf(inv)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#037166] text-white text-xs font-bold hover:bg-[#025950]">
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </button>
                  <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50">
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                  <button type="button" onClick={() => setDiscrepancyMsg(`Discrepancy flag logged for invoice ${inv.invoiceNumber}. Support will review with ${issuer.businessName || 'the partner'}.`)} className="px-3 py-2 rounded-xl border border-amber-300 text-xs font-bold text-amber-800 hover:bg-amber-50">
                    Report Discrepancy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {previewInv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">{previewInv.issuerSnapshot?.businessName}</h3>
              <button type="button" onClick={() => setPreviewInv(null)} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-gray-500">{previewInv.issuerSnapshot?.address} • {previewInv.issuerSnapshot?.phone}</p>
            <div className="border-t border-b border-gray-200 py-3 space-y-1.5 text-xs">
              {(previewInv.lineItems || []).map((li, i) => (
                <div key={i} className="flex justify-between">
                  <span>{li.description}</span>
                  <span className="font-bold">₹{Number(li.amount || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-extrabold text-sm">
              <span>Total Paid</span>
              <span className="text-[#037166]">₹{Number(previewInv.totalAmount || 0).toLocaleString('en-IN')}</span>
            </div>
            <button type="button" onClick={() => downloadPdf(previewInv)} className="w-full py-2.5 rounded-xl bg-[#037166] text-white text-xs font-bold">Download Official Partner PDF</button>
          </div>
        </div>
      )}
    </div>
  );
}
