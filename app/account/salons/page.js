'use client';

import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import React from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Headphones,
  LogOut,
  MapPin,
  Phone,
  Scissors,
  Search,
  Star,
  User,
  FileText,
  Bookmark,
} from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import GuestOtpLookupBar from '@/components/professional/GuestOtpLookupBar';
import {
  SalonBookingHeader,
  SalonStatusBadge,
  formatDateChip,
  formatDurationLabel,
} from '@/components/salon-booking/SalonBookingTheme';
import SalonCancelModal from '@/components/salon-booking/SalonCancelModal';

function SalonMyRequestsContent() {
  const [phone, setPhone] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [tab, setTab] = useState('upcoming'); // upcoming | past | cancelled
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    let resolved = '';
    try {
      resolved = new URLSearchParams(window.location.search).get('phone') || '';
    } catch {}
    if (!resolved) {
      try {
        const rawUser = localStorage.getItem('user') || localStorage.getItem('customerUser');
        if (rawUser) {
          const u = JSON.parse(rawUser);
          resolved = String(u?.phone || u?.mobile || '').replace(/\D/g, '').slice(-10);
        }
        if (!resolved) resolved = localStorage.getItem('dhub_last_salon_phone') || '';
      } catch {}
    }
    const clean = resolved.replace(/\D/g, '').slice(-10);
    setPhone(clean);
    setPhoneInput(clean);
  }, []);

  const fetchRequests = useCallback(async (targetPhone) => {
    setLoading(true);
    try {
      const token = typeof window !== 'undefined' ? (localStorage.getItem('token') || localStorage.getItem('authToken') || '') : '';
      if (!targetPhone && !token) {
        setRequests([]);
        setLoading(false);
        return;
      }
      const qs = new URLSearchParams({ verticalKey: 'unisex_salons' });
      if (targetPhone) qs.set('phone', targetPhone);
      const headers = getProRequestHeaders();
      const res = await fetch(`${PRO_API_BASE}/public/professional/requests/my?${qs.toString()}`, { headers });
      const json = await res.json();
      setRequests(Array.isArray(json?.data) ? json.data : []);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests(phone);
  }, [phone, fetchRequests]);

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
      if (statusFilter !== 'all' && String(r.status || '').toLowerCase() !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hit =
          String(r.referenceNo || '').toLowerCase().includes(q) ||
          String(r.businessName || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [categorized, tab, statusFilter, searchQuery]);

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    const clean = phoneInput.replace(/\D/g, '').slice(-10);
    if (clean.length === 10) {
      try { localStorage.setItem('dhub_last_salon_phone', clean); } catch {}
      setPhone(clean);
    }
  };

  const phoneQs = phone ? `?phone=${encodeURIComponent(phone)}` : '';

  return (
    <div className="min-h-screen bg-[#FFF7FA] text-[#17121A]">
      <SalonBookingHeader myRequestsHref={`/account/salons${phoneQs}`} />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Account Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-lg border border-[#EADCE2] p-4 space-y-1">
            <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#52525B]">My account</p>
            <Link href="/account/profile" className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#17121A] hover:bg-[#FFF7FA]">
              <User className="w-4 h-4 text-[#52525B]" /> Profile
            </Link>
            <Link href={`/account/salons${phoneQs}`} className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-bold bg-[#FDECF2] text-[#8F003B]">
              <FileText className="w-4 h-4 text-[#8F003B]" /> My requests
            </Link>
            <Link href="/account/saved" className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#17121A] hover:bg-[#FFF7FA]">
              <Bookmark className="w-4 h-4 text-[#52525B]" /> Saved
            </Link>
            <Link href="/account/support" className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#17121A] hover:bg-[#FFF7FA]">
              <Headphones className="w-4 h-4 text-[#52525B]" /> Support
            </Link>
            <Link href="/" className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#52525B] hover:bg-[#FFF7FA]">
              <LogOut className="w-4 h-4" /> Home
            </Link>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#490F29]">My requests</h1>
              <GuestOtpLookupBar accentColor="#6E1E4A" borderColor="#EADEE6" onVerified={(p) => { setPhoneInput(p); setPhone(p); fetchRequests(p); }} />
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-6 border-b border-[#EADCE2] overflow-x-auto">
              {[
                { key: 'upcoming', label: `Upcoming (${categorized.upcoming.length})` },
                { key: 'past', label: `Past (${categorized.past.length})` },
                { key: 'cancelled', label: `Cancelled (${categorized.cancelled.length})` },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`pb-3 text-sm font-bold whitespace-nowrap border-b-2 transition ${
                    tab === t.key
                      ? 'border-[#8F003B] text-[#8F003B]'
                      : 'border-transparent text-[#52525B] hover:text-[#17121A]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-4 h-4 text-[#52525B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reference or salon..."
                  aria-label="Search reference or salon"
                  className="w-full pl-9 pr-3 py-2 rounded-md border border-[#EADCE2] bg-white text-sm"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="rounded-md border border-[#EADCE2] bg-white px-3 py-2 text-sm text-[#17121A]"
              >
                <option value="all">All statuses</option>
                <option value="awaiting_confirmation">Awaiting confirmation</option>
                <option value="confirmed">Confirmed</option>
                <option value="accepted">Accepted</option>
                <option value="reschedule_requested">Reschedule pending</option>
                <option value="completed">Completed</option>
                <option value="declined">Declined</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 space-y-4">
                {loading ? (
                  <div className="bg-white rounded-lg border border-[#EADCE2] p-8 text-center text-sm text-[#52525B]">
                    Loading your salon requests...
                  </div>
                ) : visibleList.length === 0 ? (
                  <div className="bg-white rounded-lg border border-[#EADCE2] p-8 text-center space-y-3">
                    <Scissors className="w-10 h-10 text-[#8F003B] mx-auto" />
                    <p className="text-base font-bold text-[#17121A]">No salon requests in this view</p>
                    <p className="text-xs text-[#52525B]">
                      {phone ? 'Try another tab or explore verified salons nearby.' : 'Enter your booking mobile number above or sign in to view your requests.'}
                    </p>
                    <Link href="/spa-salon" className="inline-block px-5 py-2.5 rounded-md bg-[#8F003B] text-white text-xs font-bold">
                      Explore salons
                    </Link>
                  </div>
                ) : (
                  visibleList.map((b) => {
                    const st = String(b.status || '').toLowerCase();
                    const dInfo = formatDateChip(b.appointmentDate);
                    const img = resolveProMediaUrl(b.businessImage || '');
                    const trackHref = `/account/salons/track/${encodeURIComponent(b._id)}${phoneQs}`;
                    const reschedHref = `/account/salons/reschedule/${encodeURIComponent(b._id)}${phoneQs}`;
                    const reviewHref = `/account/salons/review/${encodeURIComponent(b._id)}${phoneQs}`;
                    const canModify = !['completed', 'declined', 'cancelled'].includes(st);

                    return (
                      <article key={b._id} className="bg-white rounded-lg border border-[#EADCE2] p-4 sm:p-5 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                          {img ? (
                            <img src={img} alt={b.businessName} className="w-full sm:w-36 h-32 sm:h-28 object-cover rounded-md shrink-0" />
                          ) : (
                            <div className="w-full sm:w-36 h-28 rounded-md bg-[#FDECF2] flex items-center justify-center shrink-0">
                              <Scissors className="w-8 h-8 text-[#8F003B]" />
                            </div>
                          )}

                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <h2 className="text-lg font-bold text-[#17121A]">{b.businessName}</h2>
                                <p className="text-xs text-[#52525B] flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-[#8F003B]" /> {[b.locality, b.cityName].filter(Boolean).join(', ')}
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="text-xs font-bold text-[#52525B] block mb-1">{b.referenceNo}</span>
                                <SalonStatusBadge status={b.status} />
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#17121A]">
                              <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#8F003B]" /> {dInfo.full}</span>
                              <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#8F003B]" /> {b.appointmentTime}</span>
                            </div>

                            <div className="space-y-1 pt-1">
                              {(b.selectedServices || []).map((sv, idx) => (
                                <div key={idx} className="flex justify-between text-xs text-[#52525B]">
                                  <span>{sv.name}</span>
                                  <span>₹{Number(sv.price || 0).toLocaleString('en-IN')} ({sv.durationMinutes || 45} min)</span>
                                </div>
                              ))}
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-[#EADCE2]">
                              <div>
                                <span className="text-sm font-bold text-[#17121A]">Total</span>
                                <span className="text-[11px] text-[#52525B] block">Pay at salon</span>
                              </div>
                              <span className="text-sm font-bold text-[#17121A]">
                                ₹{Number(b.estimatedTotal || 0).toLocaleString('en-IN')} · {formatDurationLabel(b.totalDurationMinutes)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Contextual Actions */}
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Link
                            href={trackHref}
                            className="flex-1 sm:flex-none px-4 py-2.5 rounded-md bg-[#8F003B] hover:bg-[#71002F] text-white text-xs font-bold text-center min-h-[40px] flex items-center justify-center"
                          >
                            View details
                          </Link>
                          {b.businessPhone && (
                            <a
                              href={`tel:${b.businessPhone}`}
                              className="px-4 py-2.5 rounded-md border border-[#EADCE2] hover:border-[#8F003B] text-[#17121A] text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px]"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#8F003B]" /> Contact salon
                            </a>
                          )}
                          {canModify && (
                            <>
                              <Link
                                href={reschedHref}
                                className="px-4 py-2.5 rounded-md border border-[#EADCE2] hover:border-[#8F003B] text-[#17121A] text-xs font-bold inline-flex items-center min-h-[40px]"
                              >
                                Reschedule
                              </Link>
                              <button
                                type="button"
                                onClick={() => setCancelTarget(b)}
                                className="px-4 py-2.5 rounded-md border border-[#FCA5A5] text-[#B91C1C] hover:bg-[#FEF2F2] text-xs font-bold min-h-[40px]"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {st === 'completed' && !b.reviewSubmitted && (
                            <Link
                              href={reviewHref}
                              className="px-4 py-2.5 rounded-md bg-[#FDECF2] border border-[#8F003B] text-[#8F003B] text-xs font-bold inline-flex items-center gap-1 min-h-[40px]"
                            >
                              <Star className="w-3.5 h-3.5" /> Rate visit
                            </Link>
                          )}
                          {(st === 'completed' || st === 'cancelled' || st === 'declined') && b.businessSlug && (
                            <Link
                              href={`/b/${encodeURIComponent(b.businessSlug)}`}
                              className="px-4 py-2.5 rounded-md border border-[#EADCE2] text-[#17121A] text-xs font-bold inline-flex items-center min-h-[40px]"
                            >
                              Book again
                            </Link>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              {/* Need Help Card */}
              <aside className="xl:col-span-4 bg-white rounded-lg border border-[#EADCE2] p-5 text-center space-y-3 shadow-sm">
                <Headphones className="w-8 h-8 text-[#8F003B] mx-auto" />
                <h3 className="text-base font-bold text-[#17121A]">Need help?</h3>
                <p className="text-xs text-[#52525B]">Have a question about your booking?</p>
                <Link
                  href="/account/support"
                  className="inline-block w-full py-2.5 rounded-md border border-[#EADCE2] hover:border-[#8F003B] text-xs font-bold text-[#17121A]"
                >
                  Contact support
                </Link>
              </aside>
            </div>
          </main>
        </div>
      </div>

      <SalonCancelModal
        open={Boolean(cancelTarget)}
        booking={cancelTarget}
        phone={phone}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => fetchRequests(phone)}
      />
    </div>
  );
}

export default function AccountSalonsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF7FA]"><div className="h-16 bg-white border-b border-gray-200 px-4 flex items-center max-w-[1160px] mx-auto"><span className="font-bold text-base" style={{color:"#6E1E4A"}}>Doorstep Hub</span></div><div className="max-w-[1160px] mx-auto px-4 py-8"><h1 className="text-3xl font-bold text-gray-900">My Salon Requests</h1><p className="text-sm text-gray-600 mt-2">Loading your verified requests...</p></div></div>}>
      <SalonMyRequestsContent />
    </Suspense>
  );
}
