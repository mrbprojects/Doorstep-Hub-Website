'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, FileText, RefreshCw, Trash2 } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  EmptyState,
  LoadingSkeleton,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';

export default function PartnerDocumentsPage() {
  const { token } = useProviderAuth();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const r = await proFetchJson('/my-businesses/documents', {
        headers: { Authorization: `Bearer ${effectiveToken}` },
      });
      const list = r?.json?.data?.documents || r?.json?.data || [];
      setDocs(Array.isArray(list) ? list : []);
    } finally {
      setLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDownload = async (docId, name) => {
    if (!effectiveToken || !docId) return;
    const res = await fetch(`${PRO_API_BASE}/my-businesses/documents/${docId}/download`, {
      headers: { Authorization: `Bearer ${effectiveToken}` },
    });
    if (!res.ok) {
      setMsg('Document file unavailable.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name || `document-${docId}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (docId) => {
    if (!effectiveToken || !docId) return;
    const r = await fetch(`${PRO_API_BASE}/my-businesses/documents/${docId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${effectiveToken}` },
    }).then((x) => x.json()).catch(() => null);
    setMsg(r?.message || 'Document updated.');
    load();
  };

  return (
    <ProfessionalPortalShell title="Document Centre" subtitle="Business proofs, branch verification files & financial documents">
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}

      <SectionCard
        title={`Stored Documents (${docs.length})`}
        action={
          <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
            <RefreshCw className="w-3.5 h-3.5 text-[#037166]" /> Refresh
          </button>
        }
      >
        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : docs.length === 0 ? (
          <EmptyState title="No documents uploaded" description="Upload KYC or branch documents in KYC & Verification or Branches." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-2.5">Document</th>
                  <th className="p-2.5">Type</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {docs.map((d, i) => (
                  <tr key={d._id || i} className="hover:bg-slate-50">
                    <td className="p-2.5 font-semibold text-[#172B3A] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#037166]" />
                      {d.title || d.documentType || d.fileName || `Document ${i + 1}`}
                    </td>
                    <td className="p-2.5 text-[#64748B]">{d.category || d.documentType || 'Business'}</td>
                    <td className="p-2.5"><StatusBadge status={d.status || d.reviewStatus || 'submitted'} /></td>
                    <td className="p-2.5">
                      <div className="flex gap-2">
                        {d._id && (
                          <button type="button" onClick={() => handleDownload(d._id, d.fileName)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] font-semibold text-[#037166]">
                            <Download className="w-3 h-3" /> Download
                          </button>
                        )}
                        {d._id && (
                          <button type="button" onClick={() => handleDelete(d._id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-red-200 font-semibold text-[#DC2626]">
                            <Trash2 className="w-3 h-3" /> Remove
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </ProfessionalPortalShell>
  );
}
