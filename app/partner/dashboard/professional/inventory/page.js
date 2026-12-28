'use client';

import { useCallback, useEffect, useState } from 'react';
import { BedDouble, CheckCircle2, FolderKanban, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  EmptyState,
  ErrorState,
  formatInr,
  LoadingSkeleton,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';

export default function PartnerInventoryPage() {
  const { token } = useProviderAuth();
  const [verticalKey, setVerticalKey] = useState('');
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  // Form fields
  const [nameOrNo, setNameOrNo] = useState('');
  const [subType, setSubType] = useState('Private');
  const [qtyOrBeds, setQtyOrBeds] = useState('2');
  const [price, setPrice] = useState('12000');
  const [saving, setSaving] = useState(false);

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) return;
    setLoading(true);
    setErr('');
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const bizRes = await proFetchJson('/my-businesses', { headers });
      const activeId = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_biz_id') : '';
      const list = bizRes?.json?.data?.businesses || [];
      const active = list.find((b) => b.providerId === activeId) || list[0];
      if (!active) {
        setLoading(false);
        return;
      }
      setVerticalKey(active.verticalKey);
      const ep =
        active.verticalKey === 'pg_hostels' ? '/pg-hostels/dashboard'
        : active.verticalKey === 'unisex_salons' ? '/unisex-salons/dashboard'
        : active.verticalKey === 'pet_care' ? '/pet-care/dashboard'
        : active.verticalKey === 'religious_services' ? '/religious-services/dashboard'
        : '/elder-care/dashboard';
      const d = await proFetchJson(ep, { headers });
      if (!d?.ok) setErr(d?.json?.message || 'Failed to load inventory.');
      else setData(d?.json?.data || {});
    } catch {
      setErr('Network error loading vertical inventory.');
    } finally {
      setLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => {
    load();
  }, [load]);

  const hdrs = { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!nameOrNo.trim()) return;
    setSaving(true);
    setMsg('');
    try {
      let url = `${PRO_API_BASE}/elder-care/rooms`;
      let body = { roomNumber: nameOrNo.trim(), roomType: subType, totalBeds: Number(qtyOrBeds || 1), monthlyCharges: Number(price || 0) };

      if (verticalKey === 'pg_hostels') {
        url = `${PRO_API_BASE}/pg-hostels/rooms`;
        body = { roomNumber: nameOrNo.trim(), totalBeds: Number(qtyOrBeds || 1), actualPrice: Number(price || 0), offerPrice: Number(price || 0) };
      } else if (verticalKey === 'unisex_salons') {
        url = `${PRO_API_BASE}/unisex-salons/resources`;
        body = { name: nameOrNo.trim(), type: subType || 'Styling Chair', quantity: Number(qtyOrBeds || 1) };
      } else if (verticalKey === 'pet_care') {
        url = `${PRO_API_BASE}/pet-care/kennels`;
        body = { kennelCode: nameOrNo.trim(), size: subType || 'Medium', status: 'available' };
      } else if (verticalKey === 'religious_services') {
        url = `${PRO_API_BASE}/religious-services/samagri`;
        body = { kitName: nameOrNo.trim(), price: Number(price || 0), itemsCount: Number(qtyOrBeds || 10) };
      }

      const r = await fetch(url, { method: 'POST', headers: hdrs, body: JSON.stringify(body) }).then((x) => x.json());
      setMsg(r?.message || (r?.success ? 'Saved successfully.' : 'Save failed.'));
      if (r?.success) {
        setNameOrNo('');
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePgRoom = async (roomId) => {
    const r = await fetch(`${PRO_API_BASE}/pg-hostels/rooms/${roomId}`, { method: 'DELETE', headers: hdrs }).then((x) => x.json());
    setMsg(r?.message || (r?.success ? 'Room removed.' : 'Unable to delete room.'));
    if (r?.success) load();
  };

  const handleKennelStatus = async (kennelId, status) => {
    const r = await fetch(`${PRO_API_BASE}/pet-care/kennels/${kennelId}/status`, {
      method: 'PATCH',
      headers: hdrs,
      body: JSON.stringify({ status }),
    }).then((x) => x.json());
    setMsg(r?.message || 'Kennel status updated.');
    load();
  };

  const rooms = Array.isArray(data.rooms) ? data.rooms : [];
  const resources = Array.isArray(data.resources) ? data.resources : [];
  const kennels = Array.isArray(data.kennels) ? data.kennels : [];
  const products = Array.isArray(data.products) ? data.products : [];
  const samagri = Array.isArray(data.samagri) ? data.samagri : [];

  return (
    <ProfessionalPortalShell
      title={verticalKey === 'elder_care' || verticalKey === 'pg_hostels' ? 'Rooms & Beds Inventory' : 'Resources & Inventory'}
      subtitle="Operational rooms, beds, styling chairs, kennels, products & samagri kits"
    >
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}
      {err && <ErrorState message={err} onRetry={load} />}

      <SectionCard
        title={
          verticalKey === 'elder_care' ? 'Add Care Room & Beds'
          : verticalKey === 'pg_hostels' ? 'Add PG Room & Sharing Beds'
          : verticalKey === 'unisex_salons' ? 'Add Salon Chair / Resource'
          : verticalKey === 'pet_care' ? 'Add Boarding Kennel'
          : 'Add Samagri Kit'
        }
        action={
          <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
            <RefreshCw className="w-3.5 h-3.5 text-[#037166]" /> Refresh
          </button>
        }
      >
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          <input
            value={nameOrNo}
            onChange={(e) => setNameOrNo(e.target.value)}
            placeholder={verticalKey === 'pet_care' ? 'Kennel Code (e.g. K-101)' : verticalKey === 'religious_services' ? 'Samagri Kit Name' : 'Room / Resource Name'}
            required
            className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs"
          />
          <input
            value={subType}
            onChange={(e) => setSubType(e.target.value)}
            placeholder="Type / Size (e.g. Private / Medium)"
            className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs"
          />
          <input
            type="number"
            min="1"
            value={qtyOrBeds}
            onChange={(e) => setQtyOrBeds(e.target.value)}
            placeholder="Beds / Qty"
            className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs"
          />
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price / Monthly ₹"
            className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs"
          />
          <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 hover:bg-[#005A52] disabled:opacity-50">
            <Plus className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Add Item'}
          </button>
        </form>
      </SectionCard>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (verticalKey === 'elder_care' || verticalKey === 'pg_hostels') ? (
        <SectionCard title={`Configured Rooms (${rooms.length})`} subtitle="Live bed capacity & pricing">
          {rooms.length === 0 ? (
            <EmptyState title="No rooms configured" description="Add your first room above to manage beds and availability." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {rooms.map((r, i) => (
                <div key={r._id || i} className="border border-[#E2E8F0] rounded-[10px] p-4 bg-white space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[#172B3A] flex items-center gap-1.5">
                        <BedDouble className="w-4 h-4 text-[#037166]" />
                        {r.roomNumber || r.roomName || `Room ${i + 1}`}
                      </div>
                      <div className="text-xs text-[#64748B]">{r.roomType || `${r.totalBeds || 1}-Sharing`}</div>
                    </div>
                    <StatusBadge status={r.status || 'available'} />
                  </div>
                  <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E2E8F0]">
                    <span className="text-[#64748B]">Beds: <strong className="text-[#172B3A]">{r.occupiedBeds || 0}/{r.totalBeds || 1}</strong></span>
                    <span className="font-bold text-[#037166]">{formatInr(r.monthlyCharges || r.offerPrice || r.actualPrice || 0)}/mo</span>
                  </div>
                  {verticalKey === 'pg_hostels' && r._id && (
                    <button type="button" onClick={() => handleDeletePgRoom(r._id)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] hover:underline">
                      <Trash2 className="w-3 h-3" /> Delete Room
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      ) : verticalKey === 'pet_care' ? (
        <SectionCard title={`Boarding Kennels (${kennels.length}) & Products (${products.length})`}>
          {kennels.length === 0 && products.length === 0 ? (
            <EmptyState title="No kennels or products yet" description="Add boarding kennels above to track pet capacity." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {kennels.map((k, i) => (
                <div key={k._id || i} className="border border-[#E2E8F0] rounded-[10px] p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#172B3A]">{k.kennelCode || `Kennel ${i + 1}`}</span>
                    <StatusBadge status={k.status || 'available'} />
                  </div>
                  <div className="text-[#64748B]">Size: {k.size || 'Standard'}</div>
                  <div className="flex gap-2 pt-1">
                    <button type="button" onClick={() => handleKennelStatus(k._id, 'available')} className="px-2 py-1 rounded-[6px] border border-[#E2E8F0] font-semibold">Available</button>
                    <button type="button" onClick={() => handleKennelStatus(k._id, 'maintenance')} className="px-2 py-1 rounded-[6px] border border-[#E2E8F0] font-semibold">Maintenance</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      ) : verticalKey === 'unisex_salons' ? (
        <SectionCard title={`Salon Resources & Chairs (${resources.length})`}>
          {resources.length === 0 ? (
            <EmptyState title="No salon resources added" description="Add styling chairs, spa rooms, or consumable stock above." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {resources.map((res, i) => (
                <div key={res._id || i} className="border border-[#E2E8F0] rounded-[10px] p-4 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#172B3A]">{res.name || `Resource ${i + 1}`}</span>
                    <StatusBadge status="active" />
                  </div>
                  <div className="text-[#64748B]">{res.type || 'Chair'} • Qty: {res.quantity || 1}</div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      ) : (
        <SectionCard title={`Samagri Kits & Templates (${samagri.length})`}>
          {samagri.length === 0 ? (
            <EmptyState title="No samagri kits configured" description="Add pooja samagri kits above." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {samagri.map((s, i) => (
                <div key={s._id || i} className="border border-[#E2E8F0] rounded-[10px] p-4 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#172B3A]">{s.kitName || s.name || `Samagri Kit ${i + 1}`}</span>
                    <span className="font-bold text-[#037166]">{formatInr(s.price || 0)}</span>
                  </div>
                  <div className="text-[#64748B]">{s.itemsCount || 0} items included</div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}
    </ProfessionalPortalShell>
  );
}
