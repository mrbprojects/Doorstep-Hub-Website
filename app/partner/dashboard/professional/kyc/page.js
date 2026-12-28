'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, Save, ShieldCheck, Upload } from 'lucide-react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';

const DOC_FIELDS = [
  { key: 'pan_card_front', label: 'PAN Card (Front)' },
  { key: 'aadhar_card_front', label: 'Aadhaar / ID Proof (Front)' },
  { key: 'aadhar_card_back', label: 'Aadhaar / ID Proof (Back)' },
  { key: 'business_proof_front', label: 'Business Licence / Registration' },
  { key: 'address_proof_front', label: 'Address Proof' },
];

export default function ProfessionalKycPage() {
  const { token, profile } = useProviderAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [kycStatus, setKycStatus] = useState('not_applied');
  const [rejectionReason, setRejectionReason] = useState('');
  const [numbers, setNumbers] = useState({ pan_number: '', aadhar_number: '', business_registration_number: '' });
  const [files, setFiles] = useState({});
  const [uploadedDocs, setUploadedDocs] = useState({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) { setLoading(false); return; }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const [bizRes, docsRes, draftRes] = await Promise.all([
        proFetchJson('/my-businesses', { headers }).catch(() => null),
        proFetchJson('/my-businesses/documents', { headers }).catch(() => null),
        proFetchJson('/professional/draft', { headers }).catch(() => null),
      ]);
      const activeId = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_biz_id') : '';
      const list = bizRes?.json?.data?.businesses || [];
      const active = list.find((b) => b.providerId === activeId) || list[0] || null;
      const hasUploaded = Boolean(
        docRec.pan_card_front || byType.pan_card_front?.storagePath ||
        docRec.aadhar_card_front || byType.aadhar_card_front?.storagePath ||
        docRec.aadhar_card_back || byType.aadhar_card_back?.storagePath ||
        docRec.business_proof_front || byType.business_proof_front?.storagePath ||
        docRec.address_proof_front || byType.address_proof_front?.storagePath
      );
      const rawKyc = String(active?.kycStatus || profile?.kyc_status || 'not_applied').toLowerCase();
      setKycStatus(
        rawKyc === 'approved' || rawKyc === 'rejected'
          ? rawKyc
          : hasUploaded
            ? rawKyc
            : 'not_applied'
      );

      const d = draftRes?.json?.data || {};
      setRejectionReason(d.kycRejectionReason || '');
      const docRec = d.documents || {};
      setNumbers({
        pan_number: docRec.pan_number || '',
        aadhar_number: docRec.aadhar_number || '',
        business_registration_number: docRec.business_registration_number || '',
      });

      const byType = {};
      for (const item of (docsRes?.json?.data || [])) {
        if (item.docCategory === 'kyc' && item.docType && !byType[item.docType]) {
          byType[item.docType] = item;
        }
      }
      setUploadedDocs({
        pan_card_front: docRec.pan_card_front || byType.pan_card_front?.storagePath || '',
        aadhar_card_front: docRec.aadhar_card_front || byType.aadhar_card_front?.storagePath || '',
        aadhar_card_back: docRec.aadhar_card_back || byType.aadhar_card_back?.storagePath || '',
        business_proof_front: docRec.business_proof_front || byType.business_proof_front?.storagePath || '',
        address_proof_front: docRec.address_proof_front || byType.address_proof_front?.storagePath || '',
      });
    } finally {
      setLoading(false);
    }
  }, [effectiveToken, profile]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!effectiveToken) return;
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      let uploadedCount = 0;
      for (const doc of DOC_FIELDS) {
        const file = files[doc.key];
        if (!file) continue;
        const fd = new FormData();
        fd.append('file', file);
        fd.append('docCategory', 'kyc');
        fd.append('docType', doc.key);
        if (numbers.pan_number) fd.append('pan_number', numbers.pan_number);
        if (numbers.aadhar_number) fd.append('aadhar_number', numbers.aadhar_number);
        if (numbers.business_registration_number) fd.append('business_registration_number', numbers.business_registration_number);

        const upRes = await fetch(`${PRO_API_BASE}/my-businesses/documents/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${effectiveToken}` },
          body: fd,
        }).then((r) => r.json()).catch(() => null);

        if (!upRes?.success) {
          setErr(upRes?.message || `Failed to upload ${doc.label}.`);
          return;
        }
        uploadedCount += 1;
      }
      setFiles({});
      setMsg(uploadedCount > 0 ? `${uploadedCount} KYC document(s) uploaded and synced for Super Admin review.` : 'Select one or more documents to upload.');
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProfessionalPortalShell
      title="KYC & Business Verification"
      subtitle="Upload and track identity, registration, and address verification documents"
    >
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#037166]" />
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase">Current KYC Status</div>
            <div className="text-sm font-bold text-slate-900 capitalize">{String(kycStatus).replace(/_/g, ' ')}</div>
            {rejectionReason && <div className="text-xs text-amber-700 mt-0.5">Note: {rejectionReason}</div>}
          </div>
        </div>
        <div className="text-xs text-slate-500">
          Private KYC documents are protected and never exposed on public listings.
        </div>
      </div>

      {msg && <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#037166]">{msg}</div>}
      {err && <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">{err}</div>}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#037166]" />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-600 mb-1">PAN Number</label>
              <input
                value={numbers.pan_number}
                onChange={(e) => setNumbers((p) => ({ ...p, pan_number: e.target.value }))}
                placeholder="ABCDE1234F"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 uppercase"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Aadhaar Number</label>
              <input
                value={numbers.aadhar_number}
                onChange={(e) => setNumbers((p) => ({ ...p, aadhar_number: e.target.value }))}
                placeholder="12-digit Aadhaar"
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Business Registration / Licence No.</label>
              <input
                value={numbers.business_registration_number}
                onChange={(e) => setNumbers((p) => ({ ...p, business_registration_number: e.target.value }))}
                placeholder="Registration Number"
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DOC_FIELDS.map((doc) => (
              <div key={doc.key} className="border border-slate-200 rounded-xl p-3 space-y-2">
                <div className="font-bold text-slate-800">{doc.label}</div>
                <label className="flex items-center justify-center gap-2 border border-dashed border-slate-300 rounded-lg p-4 cursor-pointer hover:bg-slate-50 text-slate-600">
                  <Upload className="w-4 h-4 text-[#037166]" />
                  <span>{files[doc.key]?.name || (uploadedDocs[doc.key] ? 'Uploaded — Replace' : 'Upload JPG / PNG / PDF')}</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setFiles((p) => ({ ...p, [doc.key]: f }));
                    }}
                  />
                </label>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#037166] text-white font-semibold hover:bg-[#025a51]"
          >
            <Save className="w-4 h-4" /> {saving ? 'Submitting…' : 'Submit KYC Documents'}
          </button>
        </form>
      )}
    </ProfessionalPortalShell>
  );
}
