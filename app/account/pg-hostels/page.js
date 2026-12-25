'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import {
  Search,
  Calendar,
  Phone,
  MapPin,
  BedDouble,
  User,
  Home,
  Bookmark,
  MessageSquare,
  HelpCircle,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import GuestOtpLookupBar from '@/components/professional/GuestOtpLookupBar';
import {
  PgBookingHeader,
  PgStatusBadge,
  resolvePgImage,
} from '@/components/pg-booking/PgBookingTheme';

function PgMyVisitsContent() {
  const [phoneInput, setPhoneInput] = useState('');
  const [activePhone, setActivePhone] = useState('');
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('upcoming');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let urlPhone = '';
    try { urlPhone = new URLSearchParams(window.location.search).get('phone') || ''; } catch {}
    if (urlPhone) {
      setPhoneInput(urlPhone);
      setActivePhone(urlPhone);
      return;
    }
    try {
      const raw = localStorage.getItem('user') || localStorage.getItem('dhub_user');
      if (raw) {
        const u = JSON.parse(raw);
        const p = String(u?.phone || '').replace(/\D/g, '').slice(-10);
        if (p.length >= 10) {
          setPhoneInput(p);
          setActivePhone(p);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('token') || localStorage.getItem('authToken') || ''
        : '';
    if (!activePhone && !token) {
      setVisits([]);
      return;
    }
    setLoading(true);
    const qs = new URLSearchParams({ verticalKey: 'pg_hostels' });
    if (activePhone) qs.set('phone', activePhone.replace(/\D/g, '').slice(-10));
    fetch(`${PRO_API_BASE}/public/professional/requests/my?${qs.toString()}`, {
      headers: getProRequestHeaders(),
    })
      .then((r) => r.json())
      .then((j) => setVisits(Array.isArray(j?.data) ? j.data : []))
      .catch(() => setVisits([]))
      .finally(() => setLoading(false));
  }, [activePhone]);

  const categorized = useMemo(() => {
    const upcoming = [];
    const past = [];
    const cancelled = [];
    for (const v of visits) {
      const s = String(v.status || '').toLowerCase();
      if (s === 'cancelled' || s === 'declined' || s === 'rejected') cancelled.push(v);
      else if (s === 'completed') past.push(v);
      else upcoming.push(v);
    }
    return { upcoming, past, cancelled };
  }, [visits]);

  const visibleList = useMemo(() => {
    const base = categorized[tab] || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((v) => {
      const room = v.verticalDetails?.preferredRoomType || (v.selectedServices || []).map((s) => s.name).join(', ');
      return `${v.referenceNo} ${v.businessName} ${v.cityName} ${room}`.toLowerCase().includes(q);
    });
  }, [categorized, tab, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F3F7FF] text-[#1E293B] flex flex-col">
      <PgBookingHeader />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Navigation */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-lg border border-[#DCE5F2] p-4 shadow-sm">
            <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#475569]">
              My account
            </div>
            <nav className="mt-1 space-y-1 text-sm">
              <Link
                href="/pghostels"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#1E293B] hover:bg-[#EFF6FF]"
              >
                <Home className="w-4 h-4 text-[#475569]" />
                Find PGs &amp; Hostels
              </Link>
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-md bg-[#EFF6FF] text-[#1D4ED8] font-semibold">
                <Calendar className="w-4 h-4" />
                My visits
              </div>
              <Link
                href="/account/saved"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#1E293B] hover:bg-[#EFF6FF]"
              >
                <Bookmark className="w-4 h-4 text-[#475569]" />
                Saved properties
              </Link>
              <Link
                href="/account/bookings"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#1E293B] hover:bg-[#EFF6FF]"
              >
                <MessageSquare className="w-4 h-4 text-[#475569]" />
                My enquiries
              </Link>
              <Link
                href="/account/profile"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#1E293B] hover:bg-[#EFF6FF]"
              >
                <User className="w-4 h-4 text-[#475569]" />
                Profile &amp; settings
              </Link>
              <Link
                href="/"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#475569] hover:bg-[#EFF6FF]"
              >
                <LogOut className="w-4 h-4" />
                Back to Home
              </Link>
            </nav>
          </aside>

          {/* Main List */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-3xl font-bold text-[#0F172A]">My visits</h1>
                <p className="text-sm text-[#475569] mt-0.5">
                  Track your property visits for PGs &amp; Hostels on Doorstep Hub.
                </p>
              </div>
              <GuestOtpLookupBar accentColor="#1E40AF" borderColor="#DCE5F2" onVerified={(p) => { setPhoneInput(p); setActivePhone(p); }} />
            </div>

            <div className="flex items-center gap-2 border-b border-[#DCE5F2] pb-2">
              {[
                { key: 'upcoming', label: `Upcoming (${categorized.upcoming.length})` },
                { key: 'past', label: `Past (${categorized.past.length})` },
                { key: 'cancelled', label: `Cancelled (${categorized.cancelled.length})` },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
                    tab === t.key
                      ? 'bg-[#DBEAFE] text-[#1E40AF]'
                      : 'text-[#475569] hover:bg-[#EFF6FF]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search property, room, city or visit reference..."
                aria-label="Search property visits"
                className="w-full min-h-[42px] pl-10 pr-3 rounded-md border border-[#DCE5F2] bg-white text-sm text-[#0F172A]"
              />
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-44 rounded-lg bg-white border border-[#DCE5F2] animate-pulse" />
                ))}
              </div>
            ) : visibleList.length === 0 ? (
              <div className="bg-white rounded-lg border border-[#DCE5F2] p-8 text-center space-y-3">
                <h2 className="text-xl font-bold text-[#0F172A]">No property visits found</h2>
                <p className="text-sm text-[#475569]">
                  Enter your 10-digit mobile number above or explore PG &amp; Hostel properties.
                </p>
                <Link
                  href="/pghostels"
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E3A8A]"
                >
                  Find PGs &amp; Hostels
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleList.map((v) => {
                  const roomLabel =
                    v.verticalDetails?.preferredRoomType ||
                    (v.selectedServices || []).map((s) => s.name).filter(Boolean).join(', ') ||
                    'General Property Visit';
                  const rent = Number(v.verticalDetails?.indicativeRent ?? v.estimatedTotal ?? 0);
                  const phoneForLink = activePhone || v.customerPhone || '';

                  return (
                    <article
                      key={v._id}
                      className="bg-white rounded-lg border border-[#DCE5F2] p-5 shadow-sm space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row gap-4">
                        <img
                          src={resolvePgImage(v.businessImage)}
                          alt={v.businessName || 'PG Property'}
                          className="w-full sm:w-36 h-36 sm:h-28 rounded-md object-cover border border-[#DCE5F2] shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h2 className="text-lg font-bold text-[#0F172A]">{v.businessName || 'PG Property'}</h2>
                            <PgStatusBadge status={v.status} />
                          </div>
                          <div className="text-xs text-[#475569] flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            {v.locality ? `${v.locality}, ` : ''}
                            {v.cityName || 'Hyderabad'}
                          </div>
                          <div className="text-xs text-[#1E293B] flex items-center gap-1.5">
                            <BedDouble className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            <span>{roomLabel}</span>
                            {rent > 0 && <span>· ₹{rent.toLocaleString('en-IN')}/month</span>}
                          </div>
                          <div className="text-xs text-[#1E293B] flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            <span>
                              {v.appointmentDate} at {v.appointmentTime}
                            </span>
                          </div>
                          <div className="text-xs text-[#475569]">
                            Visit reference: <strong className="text-[#0F172A]">{v.referenceNo}</strong> · Free property visit
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <Link
                          href={`/account/pg-hostels/track/${encodeURIComponent(v._id)}?phone=${encodeURIComponent(phoneForLink)}`}
                          className="min-h-[44px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white text-sm font-semibold flex items-center justify-center transition-colors"
                        >
                          View details
                        </Link>
                        {v.status === 'completed' ? (
                          <Link
                            href={`/account/pg-hostels/review/${encodeURIComponent(v._id)}?phone=${encodeURIComponent(phoneForLink)}`}
                            className="min-h-[44px] rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] text-sm font-semibold flex items-center justify-center gap-1.5"
                          >
                            <Sparkles className="w-4 h-4 text-[#1D4ED8]" />
                            Rate visit
                          </Link>
                        ) : v.businessPhone ? (
                          <a
                            href={`tel:${v.businessPhone}`}
                            className="min-h-[44px] rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] text-sm font-semibold flex items-center justify-center gap-1.5"
                          >
                            <Phone className="w-4 h-4 text-[#1D4ED8]" />
                            Contact owner
                          </a>
                        ) : (
                          <Link
                            href={`/b/${encodeURIComponent(v.businessSlug || 'qa-p25b-004')}`}
                            className="min-h-[44px] rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] text-sm font-semibold flex items-center justify-center"
                          >
                            View property
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Support Panel (no duplicate summary or My Visits CTA) */}
          <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-lg border border-[#DCE5F2] p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#0F172A] font-bold text-lg">
                <HelpCircle className="w-5 h-5 text-[#1D4ED8]" />
                Need help?
              </div>
              <p className="text-sm text-[#475569]">
                Need help with your visit, property information or accommodation preferences?
              </p>
              <Link
                href="/account/support"
                className="w-full min-h-[44px] rounded-md bg-white border border-[#DCE5F2] text-[#1D4ED8] hover:bg-[#EFF6FF] text-sm font-semibold flex items-center justify-center transition-colors"
              >
                Contact support
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function PgMyVisitsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F7FF]"><div className="h-16 bg-white border-b border-gray-200 px-4 flex items-center max-w-[1160px] mx-auto"><span className="font-bold text-base" style={{color:"#1E40AF"}}>Doorstep Hub</span></div><div className="max-w-[1160px] mx-auto px-4 py-8"><h1 className="text-3xl font-bold text-gray-900">My PG Visits</h1><p className="text-sm text-gray-600 mt-2">Loading your verified requests...</p></div></div>}>
      <PgMyVisitsContent />
    </Suspense>
  );
}
