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
  Heart,
  Bookmark,
  HelpCircle,
  LogOut,
  Sparkles,
  Settings,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import GuestOtpLookupBar from '@/components/professional/GuestOtpLookupBar';
import {
  ElderBookingHeader,
  ElderStatusBadge,
  CalendarHeartIllustration,
  resolveElderImage,
} from '@/components/elder-booking/ElderBookingTheme';

function ElderMyVisitsContent() {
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
    const qs = new URLSearchParams({ verticalKey: 'elder_care' });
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
      const tour = v.verticalDetails?.tourType || (v.selectedServices || []).map((s) => s.name).join(', ');
      return `${v.referenceNo} ${v.businessName} ${v.cityName} ${tour}`.toLowerCase().includes(q);
    });
  }, [categorized, tab, searchQuery]);

  return (
    <div className="min-h-screen bg-[#FFFCF6] text-[#334155] flex flex-col">
      <ElderBookingHeader />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-lg border border-[#D9E7DF] p-4 shadow-sm">
            <nav className="space-y-1 text-sm">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-md bg-[#E6F5EE] text-[#00796B] font-semibold">
                <Calendar className="w-4 h-4" />
                My visits
              </div>
              <Link
                href="/account/saved"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#122D24] hover:bg-[#F0F9F4]"
              >
                <Heart className="w-4 h-4 text-[#52645E]" />
                Saved facilities
              </Link>
              <Link
                href="/account/profile"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#122D24] hover:bg-[#F0F9F4]"
              >
                <User className="w-4 h-4 text-[#52645E]" />
                My profile
              </Link>
              <Link
                href="/account/support"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#122D24] hover:bg-[#F0F9F4]"
              >
                <Settings className="w-4 h-4 text-[#52645E]" />
                Account settings
              </Link>
              <Link
                href="/"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#52645E] hover:bg-[#F0F9F4]"
              >
                <LogOut className="w-4 h-4" />
                Back to Home
              </Link>
            </nav>
          </aside>

          <div className="lg:col-span-9 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-bold text-[#122D24]">My visits</h1>
              <GuestOtpLookupBar accentColor="#00796B" borderColor="#D9E7DF" onVerified={(p) => { setPhoneInput(p); setActivePhone(p); }} />
            </div>

            <div className="flex items-center gap-2 border-b border-[#D9E7DF] pb-2">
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
                      ? 'bg-[#E6F5EE] text-[#00796B] border-b-2 border-[#00796B]'
                      : 'text-[#52645E] hover:bg-[#F0F9F4]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#52645E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search facility, tour or reference..."
                aria-label="Search facility visits"
                className="w-full min-h-[44px] pl-10 pr-3 rounded-md border border-[#D9E7DF] bg-white text-sm text-[#122D24]"
              />
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-44 rounded-lg bg-white border border-[#D9E7DF] animate-pulse" />
                ))}
              </div>
            ) : visibleList.length === 0 ? (
              <div className="bg-white rounded-lg border border-[#D9E7DF] p-8 text-center space-y-4">
                <div className="flex justify-center">
                  <CalendarHeartIllustration className="w-16 h-16" />
                </div>
                <h2 className="text-xl font-bold text-[#122D24]">
                  You haven&apos;t scheduled a facility visit yet.
                </h2>
                <Link
                  href="/old-age-homes-elder-care"
                  className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-md bg-[#00796B] text-white text-sm font-semibold hover:bg-[#00695C]"
                >
                  Explore Elder Care Facilities
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleList.map((v) => {
                  const tourLabel =
                    v.verticalDetails?.tourType ||
                    (v.selectedServices || []).map((s) => s.name).filter(Boolean).join(', ') ||
                    'General facility tour';
                  const visitors = Number(v.verticalDetails?.visitorCount || 1);
                  const phoneForLink = activePhone || v.customerPhone || '';

                  return (
                    <article
                      key={v._id}
                      className="bg-white rounded-lg border border-[#D9E7DF] p-5 shadow-sm flex flex-col sm:flex-row gap-5"
                    >
                      <img
                        src={resolveElderImage(v.businessImage)}
                        alt={v.businessName || 'Elder Care Facility'}
                        className="w-full sm:w-52 h-44 sm:h-40 rounded-md object-cover border border-[#D9E7DF] shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <h2 className="text-xl font-bold text-[#122D24]">{v.businessName || 'Elder Care Facility'}</h2>
                          <div className="text-sm text-[#52645E] flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-[#00796B]" />
                            {v.cityName || 'Hyderabad'}
                          </div>
                          <div className="text-sm text-[#334155] flex items-center gap-1.5">
                            <BedDouble className="w-4 h-4 text-[#00796B]" />
                            <span>
                              {tourLabel} · {visitors} visitor{visitors > 1 ? 's' : ''}
                            </span>
                          </div>
                          <div className="text-sm text-[#334155] flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-[#00796B]" />
                            <span>
                              {v.appointmentDate} · {v.appointmentTime}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <span className="text-xs font-semibold text-[#52645E]">{v.referenceNo}</span>
                            <ElderStatusBadge status={v.status} />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          <Link
                            href={`/account/elder-care/track/${encodeURIComponent(v._id)}?phone=${encodeURIComponent(phoneForLink)}`}
                            className="min-h-[44px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-semibold flex items-center justify-center transition-colors"
                          >
                            View details
                          </Link>
                          {v.status === 'completed' ? (
                            <Link
                              href={`/account/elder-care/review/${encodeURIComponent(v._id)}?phone=${encodeURIComponent(phoneForLink)}`}
                              className="min-h-[44px] rounded-md bg-white border border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4] text-sm font-semibold flex items-center justify-center gap-1.5"
                            >
                              <Sparkles className="w-4 h-4 text-[#00796B]" />
                              Rate visit
                            </Link>
                          ) : v.businessPhone ? (
                            <a
                              href={`tel:${v.businessPhone}`}
                              className="min-h-[44px] rounded-md bg-white border border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4] text-sm font-semibold flex items-center justify-center gap-1.5"
                            >
                              <Phone className="w-4 h-4 text-[#00796B]" />
                              Call facility
                            </a>
                          ) : (
                            <Link
                              href={`/b/${encodeURIComponent(v.businessSlug || 'qa-p25b-005')}`}
                              className="min-h-[44px] rounded-md bg-white border border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4] text-sm font-semibold flex items-center justify-center"
                            >
                              View facility
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="bg-white rounded-lg border border-[#D9E7DF] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <HelpCircle className="w-6 h-6 text-[#00796B] shrink-0" />
                <div>
                  <div className="font-bold text-[#122D24]">Need help?</div>
                  <div className="text-sm text-[#52645E]">
                    Contact support for help with your visit, booking or facility details.
                  </div>
                </div>
              </div>
              <Link
                href="/account/support"
                className="min-h-[44px] px-5 rounded-md bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-semibold flex items-center justify-center"
              >
                Contact support
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ElderMyVisitsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFCF6]"><div className="h-16 bg-white border-b border-gray-200 px-4 flex items-center max-w-[1160px] mx-auto"><span className="font-bold text-base" style={{color:"#00796B"}}>Doorstep Hub</span></div><div className="max-w-[1160px] mx-auto px-4 py-8"><h1 className="text-3xl font-bold text-gray-900">My Elder Care Visits</h1><p className="text-sm text-gray-600 mt-2">Loading your verified requests...</p></div></div>}>
      <ElderMyVisitsContent />
    </Suspense>
  );
}
