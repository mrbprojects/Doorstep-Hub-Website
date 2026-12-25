'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  Headphones,
  LogOut,
  MapPin,
  PawPrint,
  Phone,
  Search,
  Star,
  User,
  FileText,
  Bookmark,
  Store,
} from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import GuestOtpLookupBar from '@/components/professional/GuestOtpLookupBar';
import {
  PetBookingHeader,
  PetProfileAvatar,
  PetStatusBadge,
  formatPetDateChip,
  formatPetDuration,
} from '@/components/pet-booking/PetBookingTheme';
import PetCancelModal from '@/components/pet-booking/PetCancelModal';

function PetMyRequestsContent() {
  const searchParams = useSearchParams();
  const [phone, setPhone] = useState(() => String(searchParams?.get('phone') || '').replace(/\D/g, '').slice(-10));
  const [phoneInput, setPhoneInput] = useState(() => String(searchParams?.get('phone') || '').replace(/\D/g, '').slice(-10));
  const [tab, setTab] = useState('upcoming');
  const [petFilter, setPetFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    if (phone) return;
    let resolved = '';
    try {
      const rawUser = localStorage.getItem('user') || localStorage.getItem('customerUser');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        resolved = String(u?.phone || u?.mobile || '').replace(/\D/g, '').slice(-10);
      }
      if (!resolved) resolved = localStorage.getItem('dhub_last_pet_phone') || '';
    } catch {}
    if (resolved) {
      setPhone(resolved);
      setPhoneInput(resolved);
    }
  }, [phone]);

  const fetchRequests = useCallback(async (targetPhone) => {
    setLoading(true);
    try {
      const token = typeof window !== 'undefined' ? (localStorage.getItem('token') || localStorage.getItem('authToken') || '') : '';
      if (!targetPhone && !token) {
        setRequests([]);
        setLoading(false);
        return;
      }
      const qs = new URLSearchParams({ verticalKey: 'pet_care_salons' });
      if (targetPhone) qs.set('phone', targetPhone);
      const headers = getProRequestHeaders();
      const res = await fetch(`${PRO_API_BASE}/public/professional/requests/my?${qs.toString()}`, { headers });
      const json = await res.json();
      const list = Array.isArray(json?.data) ? json.data : [];
      setRequests(list);
      if (list.length > 0) setSelectedId((prev) => prev || list[0]._id);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests(phone);
  }, [phone, fetchRequests]);

  const petNames = useMemo(() => {
    const names = new Set();
    for (const r of requests) {
      if (r.verticalDetails?.petName) names.add(r.verticalDetails.petName);
    }
    return Array.from(names);
  }, [requests]);

  const categorized = useMemo(() => {
    const upcoming = [];
    const past = [];
    const cancelled = [];
    for (const r of requests) {
      const s = String(r.status || '').toLowerCase();
      if (s === 'cancelled' || s === 'declined') cancelled.push(r);
      else if (s === 'completed') past.push(r);
      else upcoming.push(r);
    }
    return { upcoming, past, cancelled };
  }, [requests]);

  const visibleList = useMemo(() => {
    const base = categorized[tab] || [];
    return base.filter((r) => {
      if (petFilter !== 'all' && r.verticalDetails?.petName !== petFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hit =
          String(r.referenceNo || '').toLowerCase().includes(q) ||
          String(r.businessName || '').toLowerCase().includes(q) ||
          String(r.verticalDetails?.petName || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [categorized, tab, petFilter, searchQuery]);

  const activeSummary = visibleList.find((x) => x._id === selectedId) || visibleList[0] || null;
  const phoneQs = phone ? `?phone=${encodeURIComponent(phone)}` : '';

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    const clean = phoneInput.replace(/\D/g, '').slice(-10);
    if (clean.length === 10) {
      try { localStorage.setItem('dhub_last_pet_phone', clean); } catch {}
      setPhone(clean);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFAF3] text-[#1E293B]">
      <PetBookingHeader myRequestsHref={`/account/pet-care${phoneQs}`} />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Account Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-lg border border-[#E7DED5] p-4 space-y-1">
            <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#475569]">My account</p>
            <Link href="/account/profile" className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#1E293B] hover:bg-[#FFFAF3]">
              <User className="w-4 h-4 text-[#475569]" /> Profile
            </Link>
            <Link href={`/account/pet-care${phoneQs}`} className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-bold bg-[#FFF1E5] text-[#C2410C]">
              <FileText className="w-4 h-4 text-[#C2410C]" /> My requests
            </Link>
            <Link href="/account/saved" className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#1E293B] hover:bg-[#FFFAF3]">
              <Bookmark className="w-4 h-4 text-[#475569]" /> Saved salons
            </Link>
            <Link href="/account/support" className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#1E293B] hover:bg-[#FFFAF3]">
              <Headphones className="w-4 h-4 text-[#475569]" /> Support
            </Link>
            <Link href="/" className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#475569] hover:bg-[#FFFAF3]">
              <LogOut className="w-4 h-4" /> Home
            </Link>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A]">My requests</h1>
              <GuestOtpLookupBar accentColor="#C2410C" borderColor="#E7DED5" onVerified={(p) => { setPhoneInput(p); setPhone(p); fetchRequests(p); }} />
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-3">
              {[
                { key: 'upcoming', label: `Upcoming (${categorized.upcoming.length})` },
                { key: 'past', label: `Past (${categorized.past.length})` },
                { key: 'cancelled', label: `Cancelled (${categorized.cancelled.length})` },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`px-4 py-2 rounded-md text-xs sm:text-sm font-bold transition ${
                    tab === t.key
                      ? 'bg-[#FFF1E5] text-[#9A3412] border border-[#FDBA74]'
                      : 'bg-white text-[#475569] border border-[#E7DED5] hover:text-[#0F172A]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reference, salon or pet..."
                  aria-label="Search requests"
                  className="w-full pl-9 pr-3 py-2 rounded-md border border-[#E7DED5] bg-white text-sm"
                />
              </div>
              <select
                value={petFilter}
                onChange={(e) => setPetFilter(e.target.value)}
                aria-label="Filter by pet"
                className="rounded-md border border-[#E7DED5] bg-white px-3 py-2 text-sm text-[#0F172A]"
              >
                <option value="all">All pets</option>
                {petNames.map((pn) => (
                  <option key={pn} value={pn}>{pn}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 space-y-4">
                {loading ? (
                  <div className="bg-white rounded-lg border border-[#E7DED5] p-8 text-center text-sm text-[#475569]">
                    Loading your pet care requests...
                  </div>
                ) : visibleList.length === 0 ? (
                  <div className="bg-white rounded-lg border border-[#E7DED5] p-8 text-center space-y-3">
                    <PawPrint className="w-10 h-10 text-[#C2410C] mx-auto" />
                    <p className="text-base font-bold text-[#0F172A]">No pet care requests found</p>
                    <p className="text-xs text-[#475569]">
                      {phone ? 'Try another tab or explore Pet Care & Salons.' : 'Enter your booking mobile number above or sign in to view your requests.'}
                    </p>
                    <Link href="/pet-care" className="inline-block px-5 py-2.5 rounded-md bg-[#C2410C] text-white text-xs font-bold">
                      Explore Pet Care
                    </Link>
                  </div>
                ) : (
                  visibleList.map((b) => {
                    const st = String(b.status || '').toLowerCase();
                    const dInfo = formatPetDateChip(b.appointmentDate);
                    const img = resolveProMediaUrl(b.businessImage || '');
                    const petInfo = b.verticalDetails || {};
                    const petObj = { name: petInfo.petName || 'Pet', breed: petInfo.petBreed || '', size: petInfo.petSize || '', photo: petInfo.petPhoto || '' };
                    const trackHref = `/account/pet-care/track/${encodeURIComponent(b._id)}${phoneQs}`;
                    const reschedHref = `/account/pet-care/reschedule/${encodeURIComponent(b._id)}${phoneQs}`;
                    const reviewHref = `/account/pet-care/review/${encodeURIComponent(b._id)}${phoneQs}`;
                    const canModify = !['completed', 'declined', 'cancelled'].includes(st);

                    return (
                      <article
                        key={b._id}
                        onClick={() => setSelectedId(b._id)}
                        className="bg-white rounded-lg border border-[#E7DED5] p-4 sm:p-5 shadow-sm space-y-4 cursor-pointer"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          <div className="sm:col-span-4 flex items-center gap-3 sm:block">
                            <PetProfileAvatar pet={petObj} sizeClass="w-16 h-16 sm:w-full sm:h-28 rounded-md" />
                          </div>
                          <div className="sm:col-span-8 relative">
                            {img && <img src={img} alt={b.businessName} className="w-full h-28 object-cover rounded-md" />}
                            <div className="mt-2 sm:mt-0 sm:absolute sm:top-2 sm:right-2">
                              <PetStatusBadge status={b.status} />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h2 className="text-lg font-bold text-[#0F172A]">{b.businessName}</h2>
                              <p className="text-xs text-[#475569] flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#C2410C]" /> {[b.locality, b.cityName].filter(Boolean).join(', ')}
                              </p>
                            </div>
                            <span className="text-xs font-bold text-[#475569]">{b.referenceNo}</span>
                          </div>

                          {petInfo.petName && (
                            <p className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                              <PawPrint className="w-3.5 h-3.5 text-[#C2410C]" />
                              {[petInfo.petName, petInfo.petBreed, petInfo.petSize].filter(Boolean).join(' · ')}
                            </p>
                          )}

                          <p className="text-xs font-semibold text-[#1E293B] flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#C2410C]" /> {dInfo.full} at {b.appointmentTime}
                          </p>

                          <div className="border-t border-[#E7DED5] pt-2 space-y-1">
                            {(b.selectedServices || []).map((sv, idx) => (
                              <div key={idx} className="flex justify-between text-xs text-[#475569]">
                                <span>{sv.name} ({sv.durationMinutes || 45} min)</span>
                                <span className="font-semibold text-[#0F172A]">₹{Number(sv.price || 0).toLocaleString('en-IN')}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[#E7DED5]">
                            <span className="text-sm font-bold text-[#0F172A]">Total · Pay at salon</span>
                            <span className="text-sm font-bold text-[#0F172A]">
                              ₹{Number(b.estimatedTotal || 0).toLocaleString('en-IN')} · {formatPetDuration(b.totalDurationMinutes)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <Link
                            href={trackHref}
                            className="flex-1 sm:flex-none px-4 py-2.5 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-bold text-center min-h-[40px] flex items-center justify-center"
                          >
                            View details
                          </Link>
                          {b.businessPhone && (
                            <a
                              href={`tel:${b.businessPhone}`}
                              className="px-4 py-2.5 rounded-md border border-[#E7DED5] hover:border-[#C2410C] text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px]"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#C2410C]" /> Contact salon
                            </a>
                          )}
                          {canModify && (
                            <>
                              <Link
                                href={reschedHref}
                                className="px-4 py-2.5 rounded-md border border-[#E7DED5] text-[#0F172A] text-xs font-bold inline-flex items-center min-h-[40px]"
                              >
                                Reschedule
                              </Link>
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); setCancelTarget(b); }}
                                className="px-4 py-2.5 rounded-md border border-[#FCA5A5] text-[#B91C1C] text-xs font-bold min-h-[40px]"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {st === 'completed' && !b.reviewSubmitted && (
                            <Link
                              href={reviewHref}
                              className="px-4 py-2.5 rounded-md bg-[#FFF1E5] border border-[#C2410C] text-[#C2410C] text-xs font-bold inline-flex items-center gap-1 min-h-[40px]"
                            >
                              <Star className="w-3.5 h-3.5" /> Rate visit
                            </Link>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              {/* Right Column: Selected Summary + Need Help */}
              <aside className="xl:col-span-5 space-y-4">
                {activeSummary && (
                  <div className="bg-white rounded-lg border border-[#E7DED5] p-5 space-y-3 shadow-sm">
                    <h3 className="text-lg font-bold text-[#0F172A]">Booking summary</h3>
                    <p className="text-sm font-bold text-[#0F172A] flex items-center gap-2"><Store className="w-4 h-4 text-[#C2410C]" /> {activeSummary.businessName}</p>
                    {activeSummary.verticalDetails?.petName && (
                      <p className="text-xs text-[#475569] flex items-center gap-2">
                        <PawPrint className="w-4 h-4 text-[#C2410C]" />
                        {[activeSummary.verticalDetails.petName, activeSummary.verticalDetails.petBreed, activeSummary.verticalDetails.petSize].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="text-xs text-[#1E293B] flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#C2410C]" /> {formatPetDateChip(activeSummary.appointmentDate).full} at {activeSummary.appointmentTime}
                    </p>
                    <div className="rounded-md bg-[#FFF1E5] px-3 py-2 text-xs font-bold text-[#9A3412]">
                      Reference: {activeSummary.referenceNo}
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-lg border border-[#E7DED5] p-5 text-center space-y-3 shadow-sm">
                  <Headphones className="w-8 h-8 text-[#C2410C] mx-auto" />
                  <h3 className="text-base font-bold text-[#0F172A]">Need help?</h3>
                  <p className="text-xs text-[#475569]">Have a question about your pet care booking?</p>
                  <Link href="/account/support" className="inline-block w-full py-2.5 rounded-md border border-[#E7DED5] hover:border-[#C2410C] text-xs font-bold text-[#0F172A]">
                    Contact support
                  </Link>
                </div>
              </aside>
            </div>
          </main>
        </div>
      </div>

      <PetCancelModal
        open={Boolean(cancelTarget)}
        booking={cancelTarget}
        phone={phone}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => fetchRequests(phone)}
      />
    </div>
  );
}

export default function AccountPetCarePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFAF3]"><div className="h-16 bg-white border-b border-gray-200 px-4 flex items-center max-w-[1160px] mx-auto"><span className="font-bold text-base" style={{color:"#C2410C"}}>Doorstep Hub</span></div><div className="max-w-[1160px] mx-auto px-4 py-8"><h1 className="text-3xl font-bold text-gray-900">My Pet Care Requests</h1><p className="text-sm text-gray-600 mt-2">Loading your verified requests...</p></div></div>}>
      <PetMyRequestsContent />
    </Suspense>
  );
}
