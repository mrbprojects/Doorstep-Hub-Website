'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  PawPrint,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import ElderCareFacilityClient from './ElderCareFacilityClient';
import ProBusinessProfileShell, { getProfileTheme } from '@/components/professional/ProBusinessProfileShell';
import { getCustomerToken, useSavedBusinesses } from '@/components/professional/ProfessionalSharedModals';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';

const API_BASE = `${PRO_API_BASE}/public/b`;

export default function PublicBusinessClient({
  slug,
  initialPayload,
  isPreviewMode = false,
  querySrc,
  queryStyle,
  queryAction,
}) {
  const router = useRouter();
  const [data] = useState(initialPayload?.data || null);
  const eligible = Boolean(initialPayload?.eligible);

  if (eligible && data?.segmentKey === 'elder_care') {
    return (
      <ElderCareFacilityClient
        slug={slug}
        data={data}
        isPreviewMode={isPreviewMode}
        querySrc={querySrc}
        queryStyle={queryStyle}
        queryAction={queryAction}
      />
    );
  }

  const theme = getProfileTheme(data?.segmentKey);
  const { toggleSave, isSaved } = useSavedBusinesses();
  const saved = isSaved(data?._id || data?.publicBusinessId || slug);

  const services = useMemo(() => (Array.isArray(data?.services) ? data.services : []), [data]);
  const gallery = useMemo(() => {
    const list = [
      ...(Array.isArray(data?.gallery) ? data.gallery : []),
      ...(data?.coverImage ? [data.coverImage] : []),
      ...(data?.logo ? [data.logo] : []),
    ].filter(Boolean);
    return Array.from(new Set(list));
  }, [data]);

  const [activeTab, setActiveTab] = useState('catalogue');
  const [selectedIds, setSelectedIds] = useState(() =>
    services.length > 0 ? [services[0]._id || services[0].id] : []
  );
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [slots, setSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [savedPets, setSavedPets] = useState([]);
  const [selectedPetId, setSelectedPetId] = useState('');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [shareToast, setShareToast] = useState('');

  useEffect(() => {
    if (theme.key !== 'pet_care_salons') return;
    const token = getCustomerToken();
    if (!token) return;
    const rootApi = PRO_API_BASE.replace('/v1/dhubApi/service-provider/unified', '');
    fetch(`${rootApi}/v1/dhubApi/app/user/pets`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        const list = json?.data || json?.pets || [];
        if (Array.isArray(list) && list.length > 0) {
          setSavedPets(list);
          setSelectedPetId(list[0]._id || '');
        }
      })
      .catch(() => {});
  }, [theme.key]);

  useEffect(() => {
    if (!slug || !eligible) return;
    fetch(`${API_BASE}/${encodeURIComponent(slug)}/availability?date=${encodeURIComponent(date)}`)
      .then((r) => r.json())
      .then((json) => {
        const d = json?.data;
        if (d) {
          const all = [
            ...(d.morningSlots || []),
            ...(d.afternoonSlots || []),
            ...(d.eveningSlots || []),
          ];
          setSlots(all);
          const firstAvail = all.find((s) => s.available);
          setSelectedTime(firstAvail ? firstAvail.time : '');
        }
      })
      .catch(() => {});
  }, [slug, date, eligible]);

  if (!data || !eligible) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-md border border-[#E2E8F0] p-8 text-center shadow-sm">
          <ShieldCheck className="w-12 h-12 text-[#00796B] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0F172A]">
            {data?.businessName || 'Business Profile'}
          </h1>
          <p className="text-sm text-[#475569] mt-2">
            {initialPayload?.message || 'This business profile is currently undergoing verification and is not publicly listed yet.'}
          </p>
          <Link
            href="/"
            className="inline-block mt-5 px-5 py-2.5 rounded-lg bg-[#00796B] text-white text-sm font-semibold"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const toggleSelect = (id) => {
    if (theme.key === 'pg_hostels' || theme.key === 'religious_services') {
      setSelectedIds([id]);
      return;
    }
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedServices = services.filter((s) => selectedIds.includes(s._id || s.id));
  const totalAmount = selectedServices.reduce((sum, s) => sum + Number(s.price || 0), 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + Number(s.durationMinutes || 45), 0);

  const parseTimeMinutes = (t) => {
    const m = String(t || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (!m) return null;
    let h = Number(m[1]);
    const min = Number(m[2] || 0);
    const ap = m[3].toUpperCase();
    if (ap === 'PM' && h < 12) h += 12;
    if (ap === 'AM' && h === 12) h = 0;
    return h * 60 + min;
  };
  const closingMatch = String(data?.operatingHours || '').match(/[–-]\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM))/i);
  const closingMinutes = closingMatch ? parseTimeMinutes(closingMatch[1]) : null;
  const availableSlots = slots.filter((s) => {
    if (!s.available) return false;
    if (!closingMinutes || !totalDuration) return true;
    const sm = parseTimeMinutes(s.time);
    return sm == null ? true : sm + totalDuration <= closingMinutes;
  });
  const activePet = savedPets.find((p) => p._id === selectedPetId) || savedPets[0] || null;

  const handleProceedBooking = () => {
    if (theme.key === 'unisex_salons') {
      const qs = new URLSearchParams();
      if (selectedIds.length) qs.set('services', selectedIds.join(','));
      if (date) qs.set('date', date);
      if (selectedTime) qs.set('time', selectedTime);
      router.push(`/b/${encodeURIComponent(slug)}/book?${qs.toString()}`);
      return;
    }
    if (theme.key === 'pet_care_salons') {
      const qs = new URLSearchParams();
      if (selectedIds.length) qs.set('services', selectedIds.join(','));
      if (date) qs.set('date', date);
      if (selectedTime) qs.set('time', selectedTime);
      if (activePet?._id) qs.set('petId', String(activePet._id));
      router.push(`/b/${encodeURIComponent(slug)}/pet-book?${qs.toString()}`);
      return;
    }
    if (theme.key === 'religious_services') {
      const qs = new URLSearchParams();
      if (selectedIds.length) qs.set('services', selectedIds.join(','));
      if (date) qs.set('date', date);
      if (selectedTime) qs.set('time', selectedTime);
      router.push(`/b/${encodeURIComponent(slug)}/pooja-book?${qs.toString()}`);
      return;
    }
    if (theme.key === 'pg_hostels') {
      const qs = new URLSearchParams();
      if (selectedIds[0]) qs.set('room', selectedIds[0]);
      if (date) qs.set('date', date);
      if (selectedTime) qs.set('time', selectedTime);
      router.push(`/b/${encodeURIComponent(slug)}/visit-book?${qs.toString()}`);
      return;
    }
    if (theme.key === 'elder_care') {
      const qs = new URLSearchParams();
      if (selectedIds[0]) qs.set('room', selectedIds[0]);
      if (date) qs.set('date', date);
      if (selectedTime) qs.set('time', selectedTime);
      router.push(`/b/${encodeURIComponent(slug)}/elder-visit?${qs.toString()}`);
      return;
    }
    setReviewOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10);
    if (!customerName.trim() || cleanPhone.length < 10) {
      setError('Please enter your name and valid 10-digit mobile number.');
      return;
    }
    const effectiveTime = availableSlots.some((s) => s.time === selectedTime)
      ? selectedTime
      : (availableSlots[0]?.time || '');
    if (!effectiveTime) {
      setError('No available slot fits the selected service duration before closing time. Please choose another date or fewer services.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-platform': 'website' },
        body: JSON.stringify({
          verticalKey: data.segmentKey,
          requestType: theme.key === 'pg_hostels' ? 'visit' : 'appointment',
          customerName: customerName.trim(),
          customerPhone: cleanPhone,
          customerAddress: customerAddress.trim(),
          selectedServices: selectedServices.map((s) => ({
            serviceId: s._id || s.id,
            name: s.name,
            price: Number(s.price || 0),
            durationMinutes: Number(s.durationMinutes || 45),
            quantity: 1,
          })),
          appointmentDate: date,
          appointmentTime: effectiveTime,
          verticalDetails: activePet ? { petName: activePet.name, petBreed: activePet.breed, petType: activePet.type } : {},
          notes: notes.trim(),
          idempotencyKey: `web-${slug}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        }),
      });
      const json = await res.json();
      if (json?.success && json?.data) {
        setConfirmedBooking(json.data);
        setReviewOpen(false);
      } else {
        setError(json?.message || 'Unable to submit booking request.');
      }
    } catch {
      setError('Network error while submitting request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    if (navigator.share) {
      navigator.share({ title: data.businessName, url: shareUrl }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
      setShareToast('Link copied');
      setTimeout(() => setShareToast(''), 2000);
    }
  };

  const tabs = [
    { key: 'catalogue', label: theme.primaryTab },
    { key: 'about', label: 'About' },
    { key: 'reviews', label: `Reviews (${data.reviewCount || 0})` },
    { key: 'location', label: 'Location' },
  ];

  const primaryItem = selectedServices[0] || null;
  const primaryThumb = primaryItem
    ? resolveProMediaUrl(primaryItem.image || (Array.isArray(primaryItem.images) ? primaryItem.images[0] : ''))
    : '';

  const summarySlot = (
    <div className="space-y-4">
      <h2 style={{ color: theme.heading }} className={`text-xl font-bold ${theme.serif ? 'font-serif' : ''}`}>
        {theme.summaryTitle}
      </h2>

      {theme.key === 'pet_care_salons' && activePet && (
        <div className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#09265D] inline-flex items-center gap-1.5">
            <PawPrint className="w-3.5 h-3.5 text-[#D94B00]" />
            {activePet.name} {activePet.breed ? `• ${activePet.breed}` : ''}
          </span>
          <Link href="/profile" className="text-[#087AC1] font-semibold">Change</Link>
        </div>
      )}

      {selectedServices.length > 0 ? (
        <div className="flex items-center gap-3 pb-3 border-b border-[#E2E8F0]">
          {primaryThumb ? (
            <img src={primaryThumb} alt={primaryItem.name} className="w-14 h-12 rounded-lg object-cover border border-[#E2E8F0]" />
          ) : null}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[#101828] truncate">
              {selectedServices.length === 1 ? primaryItem.name : `${selectedServices.length} services selected`}
            </p>
            <p className="text-xs text-[#475467]">
              {totalDuration} min {theme.key === 'pg_hostels' ? '• Free visit' : ''}
            </p>
          </div>
          <span className="text-base font-bold text-[#101828]">
            {totalAmount > 0
              ? `₹${totalAmount.toLocaleString('en-IN')}${theme.key === 'pg_hostels' ? '/mo' : ''}`
              : 'Price on request'}
          </span>
        </div>
      ) : (
        <p className="text-xs text-[#475467] bg-[#F8FAFC] rounded-lg p-3 border border-[#E2E8F0]">
          Select a service from the list or request a general consultation directly.
        </p>
      )}

      <div>
        <label htmlFor="preferred-date-input" className="block text-xs font-semibold text-[#475467] mb-1.5">Preferred date</label>
        <input
          id="preferred-date-input"
          type="date"
          min={new Date().toISOString().slice(0, 10)}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#101828]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#475467] mb-1.5">Available time slots</label>
        {availableSlots.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {availableSlots.slice(0, 6).map((slot) => {
              const active = selectedTime === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => setSelectedTime(slot.time)}
                  style={
                    active
                      ? { backgroundColor: theme.selectedBg, borderColor: theme.primary, color: theme.heading }
                      : { borderColor: '#E2E8F0', color: '#334155' }
                  }
                  className="py-2 px-2 rounded-lg border text-xs font-semibold transition"
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] p-2.5 text-xs text-[#92400E] flex items-center justify-between gap-2">
            <span>No slots are available today. Please choose the next available date.</span>
            <button
              type="button"
              onClick={() => setDate(new Date(Date.now() + 86400000).toISOString().slice(0, 10))}
              className="font-bold underline shrink-0"
            >
              Tomorrow
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleProceedBooking}
        style={{ backgroundColor: theme.primary }}
        className="w-full py-3 rounded-lg text-white font-bold text-sm hover:opacity-95 transition"
      >
        {theme.ctaLabel}
      </button>

      <div
        style={{ backgroundColor: theme.selectedBg, borderColor: theme.border, color: theme.heading }}
        className="rounded-lg border px-3 py-2 text-xs font-medium text-center"
      >
        {theme.payNote}
      </div>
    </div>
  );

  const mobileStickySlot = (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs text-[#475467] truncate">
          {selectedServices.length > 0
            ? `${selectedServices.length} selected • ${totalDuration} min`
            : data.operatingHours || 'Available for direct request'}
        </p>
        <p className="text-base font-bold text-[#101828]">
          {totalAmount > 0
            ? `₹${totalAmount.toLocaleString('en-IN')}${theme.key === 'pg_hostels' ? '/mo' : ''}`
            : 'Price on request'}
        </p>
      </div>
      <button
        type="button"
        onClick={handleProceedBooking}
        style={{ backgroundColor: theme.primary }}
        className="px-5 py-3 rounded-lg text-white text-sm font-bold shrink-0"
      >
        {theme.mobileCtaLabel} →
      </button>
    </div>
  );

  return (
    <>
      <ProBusinessProfileShell
        slug={slug}
        data={data}
        theme={theme}
        items={services}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
        gallery={gallery}
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        saved={saved}
        onToggleSave={() => toggleSave(data._id || data.publicBusinessId || slug)}
        onShare={handleShare}
        summarySlot={summarySlot}
        mobileStickySlot={mobileStickySlot}
        extraBanner={
          shareToast ? (
            <div className="rounded-lg bg-[#DDF5EF] text-[#00695C] px-3 py-2 text-xs font-semibold">
              {shareToast}
            </div>
          ) : null
        }
      >
        {activeTab === 'about' && (
          <div className="rounded-md border border-[#E2E8F0] p-5 space-y-4">
            <h2 className="text-lg font-bold text-[#101828]">About {data.businessName}</h2>
            <p className="text-sm text-[#475467] leading-relaxed">
              {data.about || `${data.businessName} is a verified Doorstep Hub partner in ${data.cityName}.`}
            </p>
            {Array.isArray(data.amenities) && data.amenities.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-[#101828] mb-2">Facilities & Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {data.amenities.map((am) => (
                    <span key={am} className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#334155]">
                      {am}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="rounded-md border border-[#E2E8F0] p-5 space-y-3">
            <h2 className="text-lg font-bold text-[#101828]">Customer Reviews</h2>
            {Array.isArray(data.reviews) && data.reviews.length > 0 ? (
              data.reviews.map((rev, i) => (
                <div key={i} className="border-b border-[#F1F5F9] pb-3 last:border-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#101828]">{rev.reviewerName || 'Verified Customer'}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#101828]">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {rev.rating}
                    </span>
                  </div>
                  <p className="text-sm text-[#475467] mt-1">{rev.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#64748B]">No reviews yet.</p>
            )}
          </div>
        )}

        {activeTab === 'location' && (
          <div className="rounded-md border border-[#E2E8F0] p-5 space-y-2">
            <h2 className="text-lg font-bold text-[#101828]">Address & Operating Hours</h2>
            <p className="text-sm text-[#475467]">{data.address || [data.area, data.cityName].filter(Boolean).join(', ')}</p>
            {data.operatingHours && (
              <p className="text-sm text-[#475467]">Hours: {data.operatingHours}</p>
            )}
          </div>
        )}
      </ProBusinessProfileShell>

      {/* Review & Submit Booking Modal (Desktop & Mobile) */}
      {reviewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg sm:rounded-md rounded-t-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#101828]">{theme.summaryTitle}</h3>
                <p className="text-xs text-[#475467]">{data.businessName} • {date} {selectedTime}</p>
              </div>
              <button type="button" onClick={() => setReviewOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F1F5F9]">
                <X className="w-5 h-5 text-[#475467]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {error && (
                <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit mobile number"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">Preferred Date</label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm"
                />
              </div>
              {availableSlots.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Time Slot</label>
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.slice(0, 6).map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setSelectedTime(slot.time)}
                        style={selectedTime === slot.time ? { backgroundColor: theme.selectedBg, borderColor: theme.primary } : {}}
                        className="py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold"
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Any specific instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                style={{ backgroundColor: theme.primary }}
                className="w-full py-3 rounded-lg text-white font-bold text-sm disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : `Confirm ${theme.ctaLabel}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmedBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-md border border-[#E2E8F0] p-6 text-center space-y-3 shadow-xl">
            <CheckCircle2 className="w-12 h-12 text-[#00796B] mx-auto" />
            <h3 className="text-xl font-bold text-[#101828]">Request Sent!</h3>
            <p className="text-sm text-[#475467]">
              Your request has been sent to <strong>{data.businessName}</strong>.
            </p>
            <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-sm">
              <div className="text-xs text-[#64748B]">Booking Reference</div>
              <div className="text-lg font-bold text-[#00796B] mt-0.5">{confirmedBooking.referenceNo}</div>
              <div className="text-xs text-[#475467] mt-1">
                {confirmedBooking.appointmentDate} • {confirmedBooking.appointmentTime}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              style={{ backgroundColor: theme.primary }}
              className="w-full py-2.5 rounded-lg text-white text-sm font-bold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
