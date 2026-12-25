'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, Copy, MapPin, Plus } from 'lucide-react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

export default function PartnerBranchesPage() {
  const { token } = useProviderAuth();
  const [branches, setBranches] = useState([]);
  const [branchPrev, setBranchPrev] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [copyFromPrimary, setCopyFromPrimary] = useState(true);
  const [form, setForm] = useState({ branchName: '', cityName: '', area: '', address: '', pincode: '', latitude: '17.4486', longitude: '78.3908', operatingHours: '09:00 AM - 08:00 PM', weeklyHolidays: '' });
  const [storefrontFile, setStorefrontFile] = useState(null);
  const [interiorFile, setInteriorFile] = useState(null);
  const [addressProofFile, setAddressProofFile] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const getTok = () => (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) { setLoading(false); return; }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${t}` };
      const [brRes, prevRes] = await Promise.all([
        fetch(`${PRO_API_BASE}/my-businesses/branches`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${PRO_API_BASE}/professional-subscriptions/branch-addon/preview`, { headers }).then((r) => r.json()).catch(() => null),
      ]);
      setBranches(brRes?.data?.branches || []);
      setBranchPrev(prevRes?.data || null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const handleOpenAdd = () => {
    if (!branchPrev?.eligible) {
      setShowUpgradeModal(true);
      return;
    }
    setShowAdd(true);
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    const t = getTok();
    if (!t) return;
    setBusy(true);
    setMsg('');
    try {
      const headers = { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' };
      const ord = await fetch(`${PRO_API_BASE}/professional-subscriptions/branch-addon/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ sandboxMode: true }),
      }).then((r) => r.json());
      if (!ord?.success) {
        setMsg(ord?.message || 'Unable to create branch add-on order.');
        return;
      }
      await fetch(`${PRO_API_BASE}/professional-subscriptions/orders/verify-payment`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          orderId: ord.data._id,
          paidAmount: ord.data.finalPayableAmount,
          providerPaymentRef: `EBZ-BRN-${Date.now().toString().slice(-6)}`,
        }),
      });
      let storefrontPhoto = '';
      const interiorPhotos = [];
      let addressProof = null;
      const uploadDoc = async (fileObj, docCategory, docType) => {
        if (!fileObj) return null;
        const fd = new FormData();
        fd.append('file', fileObj);
        fd.append('docCategory', docCategory);
        fd.append('docType', docType);
        const upRes = await fetch(`${PRO_API_BASE}/my-businesses/documents/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${t}` },
          body: fd,
        }).then((r) => r.json()).catch(() => null);
        return upRes?.data || null;
      };
      const sfUp = await uploadDoc(storefrontFile, 'gallery', 'storefront_photo');
      if (sfUp?.storagePath) storefrontPhoto = `/${sfUp.storagePath}`;
      const intUp = await uploadDoc(interiorFile, 'gallery', 'interior_photo');
      if (intUp?.storagePath) interiorPhotos.push(`/${intUp.storagePath}`);
      const apUp = await uploadDoc(addressProofFile, 'kyc', 'branch_address_proof');
      if (apUp?._id) {
        addressProof = {
          _id: apUp._id,
          docType: 'branch_address_proof',
          originalName: apUp.originalName,
          mimeType: apUp.mimeType,
          fileUrl: `/v1/dhubApi/service-provider/unified/my-businesses/documents/${apUp._id}/download`,
          verificationStatus: 'pending_review',
        };
      }

      const payload = {
        ...form,
        weeklyHolidays: form.weeklyHolidays ? form.weeklyHolidays.split(',').map((x) => x.trim()).filter(Boolean) : [],
        ...(storefrontPhoto ? { storefrontPhoto, coverImage: storefrontPhoto } : {}),
        ...(interiorPhotos.length ? { interiorPhotos } : {}),
        ...(addressProof ? { addressProof, documents: [addressProof] } : {}),
      };
      const created = await fetch(`${PRO_API_BASE}/my-businesses/branches`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      }).then((r) => r.json());
      if (!created?.success) {
        setMsg(created?.message || 'Failed to create branch.');
        return;
      }
      if (copyFromPrimary && created.data?._id) {
        await fetch(`${PRO_API_BASE}/my-businesses/branches/${created.data._id}/copy-setup`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ sourceBranchId: 'primary', fields: ['categories', 'rates', 'packages', 'addons', 'operatingHours', 'amenities'] }),
        });
      }
      setMsg('Branch created with photographs & address proof, and submitted for Super Admin verification.');
      setShowAdd(false);
      setForm({ branchName: '', cityName: '', area: '', address: '', pincode: '', latitude: '17.4486', longitude: '78.3908', operatingHours: '09:00 AM - 08:00 PM', weeklyHolidays: '' });
      setStorefrontFile(null);
      setInteriorFile(null);
      setAddressProofFile(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProfessionalPortalShell title="My branches" subtitle="Manage your locations, setup, and availability">
      {msg && (
        <div className="bg-[#E6F5EE] border border-[#DCE5E9] text-[#00695C] text-xs font-semibold p-3 rounded-lg">
          {msg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#475569]">
          Each branch has independent service rates, sample photos, operating hours, and bookings.
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#00796B] hover:bg-[#00695C] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Add branch
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-[#DCE5E9] rounded-xl p-8 text-center text-sm text-[#475569]">
          Loading branches...
        </div>
      ) : (
        <div className="bg-white border border-[#DCE5E9] rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FA] border-b border-[#DCE5E9] text-[#475569]">
              <tr>
                <th className="px-4 py-3 font-bold">Branch</th>
                <th className="px-4 py-3 font-bold">Location</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE5E9]">
              {branches.map((b) => (
                <tr key={b._id}>
                  <td className="px-4 py-3 font-bold text-[#0F172A] flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#00796B]" />
                    <span>{b.branchName}</span>
                  </td>
                  <td className="px-4 py-3 text-[#334155]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#475569]" />
                      {b.cityName}{b.area ? ` • ${b.area}` : ''}{b.isPrimary ? ' • Main' : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      b.status === 'active' ? 'bg-[#E6F5EE] text-[#15803D]' : 'bg-slate-100 text-[#475569]'
                    }`}>
                      {b.status === 'active' ? 'Active' : b.status || 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href="/partner/dashboard/professional/services"
                      className="px-3 py-1.5 rounded-lg border border-[#DCE5E9] text-[#00796B] font-bold hover:bg-[#E6F5EE]"
                    >
                      {b.status === 'active' ? 'Manage' : 'Finish setup'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {branchPrev?.branchCatalog && (
        <div className="bg-[#E6F5EE] border border-[#DCE5E9] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-bold text-sm text-[#0F172A]">Additional branch package (50% of main plan)</div>
            <div className="text-xs text-[#334155]">Each location has its own rates, photos, and hours.</div>
          </div>
          <div className="text-xs font-extrabold text-[#00695C]">
            ₹{branchPrev.branchCatalog.sixMonths} / 6 months &nbsp;|&nbsp; ₹{branchPrev.branchCatalog.annual} / year (excl. GST)
          </div>
        </div>
      )}

      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[#0F172A]">Upgrade required</h3>
            <p className="text-xs text-[#334155]">
              {branchPrev?.message || 'Your current plan includes one business location. Upgrade to a six-month or annual paid plan to manage additional branches.'}
            </p>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowUpgradeModal(false)} className="px-4 py-2 rounded-lg border border-[#DCE5E9] text-xs font-bold text-[#334155]">
                Maybe Later
              </button>
              <Link href="/partner/dashboard/professional/subscription" className="px-4 py-2 rounded-lg bg-[#00796B] text-white text-xs font-bold">
                View Business Plans
              </Link>
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreateBranch} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3">
            <h3 className="text-base font-extrabold text-[#0F172A]">Add Additional Branch</h3>
            {branchPrev?.quote && (
              <div className="bg-[#E6F5EE] border border-[#DCE5E9] rounded-lg p-3 text-xs text-[#00695C]">
                Prorated Add-On: ₹{branchPrev.quote.proratedBasePrice} + ₹{branchPrev.quote.gstAmount} GST = <strong>₹{branchPrev.quote.totalPayable}</strong> ({branchPrev.remainingDays} days remaining)
              </div>
            )}
            <input required placeholder="Branch Name (e.g. Indiranagar)" value={form.branchName} onChange={(e) => setForm({ ...form, branchName: e.target.value })} className="w-full border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="City (e.g. Bengaluru)" value={form.cityName} onChange={(e) => setForm({ ...form, cityName: e.target.value })} className="border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
              <input required placeholder="Locality / Area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
            </div>
            <input required placeholder="Complete Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
            <input placeholder="6-digit Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="w-full border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Operating Hours" value={form.operatingHours} onChange={(e) => setForm({ ...form, operatingHours: e.target.value })} className="border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
              <input placeholder="Weekly Holidays (e.g. Sunday)" value={form.weeklyHolidays} onChange={(e) => setForm({ ...form, weeklyHolidays: e.target.value })} className="border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
              <input placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="border border-[#DCE5E9] rounded-lg px-3 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs text-[#334155]">
              <label className="block">Storefront Photo <input type="file" accept="image/*" onChange={(e) => setStorefrontFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-xs" /></label>
              <label className="block">Interior Photo <input type="file" accept="image/*" onChange={(e) => setInteriorFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-xs" /></label>
              <label className="block">Branch Address Proof (Image / PDF) <input type="file" accept="image/*,.pdf" onChange={(e) => setAddressProofFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-xs" /></label>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#334155]">
              <input type="checkbox" checked={copyFromPrimary} onChange={(e) => setCopyFromPrimary(e.target.checked)} />
              <Copy className="w-3.5 h-3.5 text-[#00796B]" />
              <span>Copy Setup From Main Business (categories, rates, hours, amenities)</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg border border-[#DCE5E9] text-xs font-bold">Cancel</button>
              <button type="submit" disabled={busy} className="px-4 py-2 rounded-lg bg-[#00796B] text-white text-xs font-bold">
                {busy ? 'Processing...' : `Pay & Create Branch`}
              </button>
            </div>
          </form>
        </div>
      )}
    </ProfessionalPortalShell>
  );
}
