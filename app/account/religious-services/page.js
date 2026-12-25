'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import {
  Search,
  Calendar,
  Clock,
  Phone,
  MapPin,
  Languages,
  User,
  Home,
  Bell,
  HelpCircle,
  LogOut,
  ClipboardList,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import GuestOtpLookupBar from '@/components/professional/GuestOtpLookupBar';
import {
  ReligiousBookingHeader,
  ReligiousLotusDivider,
  ReligiousStatusBadge,
  LotusIcon,
  resolveReligiousImage,
} from '@/components/religious-booking/ReligiousBookingTheme';

function formatDuration(mins) {
  const m = Number(mins || 60);
  if (m >= 60) {
    const hrs = Math.floor(m / 60);
    const rem = m % 60;
    return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} ${hrs === 1 ? 'hour' : 'hours'}`;
  }
  return `${m} min`;
}

function ReligiousRequestsContent() {
  const [phoneInput, setPhoneInput] = useState('');
  const [activePhone, setActivePhone] = useState('');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCeremony, setSelectedCeremony] = useState('all');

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

  const loadRequests = async (phoneVal) => {
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('token') || localStorage.getItem('authToken') || ''
        : '';
    if (!phoneVal && !token) {
      setRequests([]);
      return;
    }
    setLoading(true);
    try {
      const qs = new URLSearchParams({ verticalKey: 'religious_services' });
      if (phoneVal) qs.set('phone', phoneVal.replace(/\D/g, '').slice(-10));
      const res = await fetch(`${PRO_API_BASE}/public/professional/requests/my?${qs.toString()}`, {
        headers: getProRequestHeaders(),
      });
      const json = await res.json().catch(() => ({}));
      setRequests(Array.isArray(json?.data) ? json.data : []);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests(activePhone);
  }, [activePhone]);

  const ceremonyOptions = useMemo(() => {
    const set = new Set();
    for (const r of requests) {
      const name = (r.selectedServices || []).map((s) => s.name).filter(Boolean).join(', ');
      if (name) set.add(name);
    }
    return Array.from(set);
  }, [requests]);

  const categorized = useMemo(() => {
    const upcoming = [];
    const past = [];
    const cancelled = [];
    for (const r of requests) {
      const s = String(r.status || '').toLowerCase();
      if (s === 'cancelled' || s === 'declined' || s === 'rejected') {
        cancelled.push(r);
      } else if (s === 'completed') {
        past.push(r);
      } else {
        upcoming.push(r);
      }
    }
    return { upcoming, past, cancelled };
  }, [requests]);

  const visibleList = useMemo(() => {
    const base = categorized[tab] || [];
    const q = searchQuery.trim().toLowerCase();
    return base.filter((r) => {
      const ceremony = (r.selectedServices || []).map((s) => s.name).filter(Boolean).join(', ');
      if (selectedCeremony !== 'all' && ceremony !== selectedCeremony) return false;
      if (!q) return true;
      const hay = `${r.referenceNo} ${r.businessName} ${ceremony} ${r.verticalDetails?.preferredLanguage || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [categorized, tab, searchQuery, selectedCeremony]);

  return (
    <div className="min-h-screen bg-[#FFFBF3] text-[#241A15] flex flex-col">
      <ReligiousBookingHeader />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Desktop Left Account Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-lg border border-[#E8DDC9] p-4 shadow-sm">
            <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#57534E]">
              My account
            </div>
            <nav className="mt-1 space-y-1 text-sm">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-md bg-[#FFF0D5] text-[#943407] font-semibold">
                <LotusIcon className="w-4 h-4" />
                Religious Services
              </div>
              <Link
                href="/account/bookings"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#241A15] hover:bg-[#FFF8EB]"
              >
                <ClipboardList className="w-4 h-4 text-[#57534E]" />
                My requests
              </Link>
              <Link
                href="/account/profile"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#241A15] hover:bg-[#FFF8EB]"
              >
                <User className="w-4 h-4 text-[#57534E]" />
                Profile
              </Link>
              <Link
                href="/account/saved"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#241A15] hover:bg-[#FFF8EB]"
              >
                <MapPin className="w-4 h-4 text-[#57534E]" />
                Addresses
              </Link>
              <Link
                href="/account/notifications"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#241A15] hover:bg-[#FFF8EB]"
              >
                <Bell className="w-4 h-4 text-[#57534E]" />
                Notifications
              </Link>
              <Link
                href="/account/support"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#241A15] hover:bg-[#FFF8EB]"
              >
                <HelpCircle className="w-4 h-4 text-[#57534E]" />
                Support
              </Link>
              <Link
                href="/"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#57534E] hover:bg-[#FFF8EB]"
              >
                <LogOut className="w-4 h-4" />
                Back to Home
              </Link>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-6 space-y-5">
            <ReligiousLotusDivider label="Religious Services" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-serif text-3xl font-bold text-[#451A0A]">My requests</h1>
              <GuestOtpLookupBar accentColor="#943407" borderColor="#E8DDC9" onVerified={(p) => { setPhoneInput(p); setActivePhone(p); }} />
            </div>

            {/* Status Tabs */}
            <div className="flex items-center gap-2 border-b border-[#E8DDC9] pb-2">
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
                      ? 'bg-[#FFF0D5] text-[#943407] border border-[#D4A13B]/40'
                      : 'text-[#57534E] hover:bg-[#FFF8EB]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Search & Filter */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reference, pandit or pooja..."
                  aria-label="Search pooja requests"
                  className="w-full min-h-[42px] pl-10 pr-3 rounded-md border border-[#E8DDC9] bg-white text-sm text-[#241A15]"
                />
              </div>
              <select
                value={selectedCeremony}
                onChange={(e) => setSelectedCeremony(e.target.value)}
                aria-label="Filter by ceremony"
                className="w-full min-h-[42px] px-3 rounded-md border border-[#E8DDC9] bg-white text-sm text-[#241A15]"
              >
                <option value="all">All Religious Services</option>
                {ceremonyOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Cards */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-44 rounded-lg bg-white border border-[#E8DDC9] animate-pulse" />
                ))}
              </div>
            ) : visibleList.length === 0 ? (
              <div className="bg-white rounded-lg border border-[#E8DDC9] p-8 text-center space-y-3">
                <div className="flex justify-center">
                  <LotusIcon className="w-8 h-8" />
                </div>
                <h2 className="font-serif text-xl font-bold text-[#451A0A]">No pooja requests found</h2>
                <p className="text-sm text-[#57534E]">
                  Enter your 10-digit booking mobile number above or explore trusted pandits.
                </p>
                <Link
                  href="/religious-services"
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-[#893410] text-white text-sm font-semibold hover:bg-[#702508]"
                >
                  Explore Religious Services
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleList.map((r) => {
                  const ceremony =
                    (r.selectedServices || []).map((s) => s.name).filter(Boolean).join(', ') ||
                    'Religious Ceremony';
                  const lang = r.verticalDetails?.preferredLanguage || 'Telugu';
                  const vType = r.verticalDetails?.venueType || 'At home';
                  const samagriText = r.verticalDetails?.samagriLabel || (r.samagriAmount > 0 ? 'By pandit' : 'Customer arranges');
                  const dakshina = Number(r.dakshinaAmount ?? (r.estimatedTotal - (r.samagriAmount || 0)) ?? 0);
                  const samagriAmt = Number(r.samagriAmount || 0);
                  const total = Number(r.estimatedTotal || 0);
                  const phoneForLink = activePhone || r.customerPhone || '';

                  return (
                    <article
                      key={r._id}
                      className="bg-white rounded-lg border border-[#E8DDC9] p-5 shadow-sm space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-xs font-medium text-[#57534E]">
                            {r.businessName || 'Pandit'} · {r.cityName || 'Hyderabad'}
                          </div>
                          <h2 className="font-serif text-xl font-bold text-[#451A0A] mt-0.5">{ceremony}</h2>
                        </div>
                        <ReligiousStatusBadge status={r.status} />
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#241A15]">
                        <span className="inline-flex items-center gap-1.5">
                          <Languages className="w-4 h-4 text-[#943407]" />
                          {lang}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Home className="w-4 h-4 text-[#943407]" />
                          {vType}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-[#943407]" />
                          {r.appointmentDate} · {r.appointmentTime}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#943407]" />
                          {formatDuration(r.totalDurationMinutes)}
                        </span>
                      </div>

                      <div className="text-xs text-[#57534E]">
                        Ref: <strong className="text-[#241A15]">{r.referenceNo}</strong> · Samagri: {samagriText}
                      </div>

                      <div className="border-t border-[#E8DDC9] pt-3 space-y-1.5 text-sm">
                        <div className="flex justify-between text-[#57534E]">
                          <span>Dakshina</span>
                          <span>₹{dakshina.toLocaleString('en-IN')}</span>
                        </div>
                        {samagriAmt > 0 && (
                          <div className="flex justify-between text-[#57534E]">
                            <span>Samagri by pandit</span>
                            <span>₹{samagriAmt.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        <div className="flex justify-between px-3 py-2 rounded-lg bg-[#FFF0D5] font-bold text-[#451A0A]">
                          <span>Total</span>
                          <span>₹{total.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-xs text-[#57534E] italic">Pay directly to pandit.</div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <Link
                          href={`/account/religious-services/track/${encodeURIComponent(r._id)}?phone=${encodeURIComponent(phoneForLink)}`}
                          className="min-h-[44px] rounded-md bg-[#893410] hover:bg-[#702508] text-white text-sm font-semibold flex items-center justify-center transition-colors"
                        >
                          View details
                        </Link>
                        {r.status === 'completed' ? (
                          <Link
                            href={`/account/religious-services/review/${encodeURIComponent(r._id)}?phone=${encodeURIComponent(phoneForLink)}`}
                            className="min-h-[44px] rounded-md bg-white border border-[#B7791F] text-[#451A0A] hover:bg-[#FFF0D5] text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Sparkles className="w-4 h-4 text-[#B7791F]" />
                            Rate pooja
                          </Link>
                        ) : r.businessPhone ? (
                          <a
                            href={`tel:${r.businessPhone}`}
                            className="min-h-[44px] rounded-md bg-white border border-[#B7791F] text-[#451A0A] hover:bg-[#FFF0D5] text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Phone className="w-4 h-4 text-[#943407]" />
                            Contact pandit
                          </a>
                        ) : (
                          <Link
                            href={`/b/${encodeURIComponent(r.businessSlug || 'qa-p25b-003')}`}
                            className="min-h-[44px] rounded-md bg-white border border-[#B7791F] text-[#451A0A] hover:bg-[#FFF0D5] text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <RefreshCw className="w-4 h-4 text-[#943407]" />
                            Book again
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Spiritual Photo + Need Help */}
          <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-lg border border-[#E8DDC9] overflow-hidden shadow-sm">
              <img
                src={resolveReligiousImage('')}
                alt="Traditional pooja brass kalash and diya"
                className="w-full h-48 object-cover"
              />
            </div>

            <div className="bg-white rounded-lg border border-[#E8DDC9] p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#451A0A] font-serif font-bold text-lg">
                <HelpCircle className="w-5 h-5 text-[#943407]" />
                Need help?
              </div>
              <p className="text-sm text-[#57534E]">
                For changes, cancellations, or any assistance with your pooja booking.
              </p>
              <Link
                href="/account/support"
                className="w-full min-h-[44px] rounded-md bg-[#893410] hover:bg-[#702508] text-white text-sm font-semibold flex items-center justify-center transition-colors"
              >
                Get support
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function ReligiousAccountRequestsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFBF3]"><div className="h-16 bg-white border-b border-gray-200 px-4 flex items-center max-w-[1160px] mx-auto"><span className="font-bold text-base" style={{color:"#943407"}}>Doorstep Hub</span></div><div className="max-w-[1160px] mx-auto px-4 py-8"><h1 className="text-3xl font-bold text-gray-900">My Pooja Requests</h1><p className="text-sm text-gray-600 mt-2">Loading your verified requests...</p></div></div>}>
      <ReligiousRequestsContent />
    </Suspense>
  );
}
