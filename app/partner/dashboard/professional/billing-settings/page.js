'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

export default function PartnerBillingSettingsPage() {
  const { token } = useProviderAuth();
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    displayBusinessName: '',
    legalBusinessName: '',
    constitution: 'Proprietorship',
    billingAddress: '',
    phone: '',
    email: '',
    gstRegistered: false,
    gstin: '',
    stateCode: '36',
    configuredRatePercent: '0',
    hsnSac: '',
    invoicePrefix: 'PRO',
    signatoryName: '',
    paymentTerms: 'Due on receipt',
    termsAndConditions: 'This document is issued by the service provider identified above.',
    upiId: '',
    bankEnabled: false,
    bankName: '',
    accountNumber: '',
    ifsc: '',
  });

  const getTok = () =>
    (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) return;
    const res = await fetch(`${PRO_API_BASE}/billing-profile`, {
      headers: { Authorization: `Bearer ${t}` },
    })
      .then((r) => r.json())
      .catch(() => null);
    const bp = res?.data?.billingProfile || {};
    const id = res?.data?.resolvedIdentity || {};
    setForm((prev) => ({
      ...prev,
      displayBusinessName: bp.businessIdentity?.displayBusinessName || id.tradeName || '',
      legalBusinessName: bp.businessIdentity?.legalBusinessName || id.legalName || '',
      constitution: bp.businessIdentity?.constitution || id.businessType || 'Proprietorship',
      billingAddress: bp.businessIdentity?.billingAddress || id.address || '',
      phone: bp.businessIdentity?.phone || id.phone || '',
      email: bp.businessIdentity?.email || id.email || '',
      gstRegistered: Boolean(bp.taxConfig?.gstRegistered),
      gstin: bp.taxConfig?.gstin || '',
      stateCode: bp.taxConfig?.stateCode || '36',
      configuredRatePercent: String(bp.taxConfig?.configuredRatePercent ?? 0),
      hsnSac: bp.taxConfig?.hsnSac || '',
      invoicePrefix: bp.invoicePreferences?.invoicePrefix || id.invoicePrefix || 'PRO',
      signatoryName: bp.invoicePreferences?.signatoryName || id.signatoryName || '',
      paymentTerms: bp.invoicePreferences?.paymentTerms || 'Due on receipt',
      termsAndConditions: bp.invoicePreferences?.termsAndConditions || prev.termsAndConditions,
      upiId: bp.paymentPreferences?.upiId || '',
      bankEnabled: Boolean(bp.paymentPreferences?.bankEnabled),
      bankName: bp.paymentPreferences?.bankName || '',
      accountNumber: bp.paymentPreferences?.accountNumber || '',
      ifsc: bp.paymentPreferences?.ifsc || '',
    }));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    const t = getTok();
    if (!t) return;
    const res = await fetch(`${PRO_API_BASE}/billing-profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({
        businessIdentity: {
          displayBusinessName: form.displayBusinessName,
          legalBusinessName: form.legalBusinessName,
          constitution: form.constitution,
          billingAddress: form.billingAddress,
          phone: form.phone,
          email: form.email,
        },
        taxConfig: {
          gstRegistered: form.gstRegistered,
          gstin: form.gstRegistered ? form.gstin : '',
          stateCode: form.stateCode,
          taxTreatment: form.gstRegistered ? 'gst_registered' : 'non_gst',
          configuredRatePercent: form.gstRegistered ? Number(form.configuredRatePercent || 0) : 0,
          hsnSac: form.hsnSac,
        },
        invoicePreferences: {
          invoicePrefix: form.invoicePrefix,
          signatoryName: form.signatoryName || form.displayBusinessName,
          paymentTerms: form.paymentTerms,
          termsAndConditions: form.termsAndConditions,
        },
        paymentPreferences: {
          upiEnabled: true,
          upiId: form.upiId,
          bankEnabled: form.bankEnabled,
          bankName: form.bankName,
          accountNumber: form.accountNumber,
          ifsc: form.ifsc,
        },
      }),
    }).then((r) => r.json());
    setMsg(res?.message || 'Billing settings saved');
  };

  const handleDownloadSample = async () => {
    const t = getTok();
    if (!t) return;
    const resp = await fetch(`${PRO_API_BASE}/billing-profile/preview-pdf`, {
      headers: { Authorization: `Bearer ${t}` },
    });
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  return (
    <ProfessionalPortalShell
      title="Billing & Invoice Settings"
      subtitle="Configure your own partner logo, legal identity, GST/non-GST treatment, invoice series & UPI"
    >
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-semibold">
          {msg}
        </div>
      )}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Section A — Business Identity</h2>
          <input className="w-full border rounded-xl px-3 py-2 text-xs" placeholder="Display Business Name" value={form.displayBusinessName} onChange={(e) => setForm({ ...form, displayBusinessName: e.target.value })} />
          <input className="w-full border rounded-xl px-3 py-2 text-xs" placeholder="Legal Business Name" value={form.legalBusinessName} onChange={(e) => setForm({ ...form, legalBusinessName: e.target.value })} />
          <input className="w-full border rounded-xl px-3 py-2 text-xs" placeholder="Billing Address" value={form.billingAddress} onChange={(e) => setForm({ ...form, billingAddress: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <input className="border rounded-xl px-3 py-2 text-xs" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input className="border rounded-xl px-3 py-2 text-xs" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Section B — Tax Configuration</h2>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={form.gstRegistered} onChange={(e) => setForm({ ...form, gstRegistered: e.target.checked })} />
            GST Registered Partner
          </label>
          {form.gstRegistered ? (
            <div className="grid grid-cols-2 gap-2">
              <input className="border rounded-xl px-3 py-2 text-xs" placeholder="GSTIN" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
              <input className="border rounded-xl px-3 py-2 text-xs" placeholder="State Code (e.g. 36)" value={form.stateCode} onChange={(e) => setForm({ ...form, stateCode: e.target.value })} />
              <input className="border rounded-xl px-3 py-2 text-xs" placeholder="GST Rate %" value={form.configuredRatePercent} onChange={(e) => setForm({ ...form, configuredRatePercent: e.target.value })} />
              <input className="border rounded-xl px-3 py-2 text-xs" placeholder="HSN / SAC" value={form.hsnSac} onChange={(e) => setForm({ ...form, hsnSac: e.target.value })} />
            </div>
          ) : (
            <p className="text-xs text-slate-500">Non-GST commercial invoice mode active. No GSTIN or tax is added.</p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Section C — Invoice Preferences</h2>
          <div className="grid grid-cols-2 gap-2">
            <input className="border rounded-xl px-3 py-2 text-xs" placeholder="Invoice Prefix (e.g. SAL)" value={form.invoicePrefix} onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })} />
            <input className="border rounded-xl px-3 py-2 text-xs" placeholder="Authorised Signatory" value={form.signatoryName} onChange={(e) => setForm({ ...form, signatoryName: e.target.value })} />
          </div>
          <input className="w-full border rounded-xl px-3 py-2 text-xs" placeholder="Payment Terms" value={form.paymentTerms} onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })} />
          <textarea className="w-full border rounded-xl px-3 py-2 text-xs" rows={2} placeholder="Terms & Conditions" value={form.termsAndConditions} onChange={(e) => setForm({ ...form, termsAndConditions: e.target.value })} />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Section D — Partner Payment Preferences</h2>
          <input className="w-full border rounded-xl px-3 py-2 text-xs" placeholder="Partner Business UPI ID" value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} />
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={form.bankEnabled} onChange={(e) => setForm({ ...form, bankEnabled: e.target.checked })} />
            Include Partner Bank Details on Invoices
          </label>
          {form.bankEnabled && (
            <div className="grid grid-cols-3 gap-2">
              <input className="border rounded-xl px-3 py-2 text-xs" placeholder="Bank Name" value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} />
              <input className="border rounded-xl px-3 py-2 text-xs" placeholder="Account No" value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} />
              <input className="border rounded-xl px-3 py-2 text-xs" placeholder="IFSC" value={form.ifsc} onChange={(e) => setForm({ ...form, ifsc: e.target.value })} />
            </div>
          )}
        </div>

        <div className="lg:col-span-2 flex gap-3">
          <button type="button" onClick={handleDownloadSample} className="px-4 py-2.5 rounded-xl border border-[#037166] text-[#037166] text-xs font-bold">
            Download Sample PDF
          </button>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#037166] text-white text-xs font-bold">
            Save Billing Settings
          </button>
        </div>
      </form>
    </ProfessionalPortalShell>
  );
}
