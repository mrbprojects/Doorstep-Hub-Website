'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Calendar,
  User,
  Menu,
  X,
  Check,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  HeartHandshake,
} from 'lucide-react';
import { resolveProMediaUrl } from '@/lib/proApiBase';

export const ELDER_TOKENS = {
  primary: '#00796B',
  primaryHover: '#00695C',
  deepForest: '#123D32',
  heading: '#122D24',
  textMain: '#334155',
  textMuted: '#52645E',
  pageBg: '#FFFCF6',
  cardBg: '#FFFFFF',
  selectedBg: '#E6F5EE',
  lightGreenBg: '#F0F9F4',
  border: '#D9E7DF',
  confirmedText: '#166534',
  pendingText: '#92400E',
  danger: '#B42318',
};

export const FALLBACK_ELDER_IMAGE = '/images/elder-care-placeholder.jpg';

export function resolveElderImage(raw) {
  const url = resolveProMediaUrl(raw);
  return url || FALLBACK_ELDER_IMAGE;
}

export function CalendarHeartIllustration({ className = 'w-16 h-16' }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect x="12" y="16" width="56" height="50" rx="10" fill="#F0F9F4" stroke="#00796B" strokeWidth="2.5" />
      <path d="M12 30H68" stroke="#00796B" strokeWidth="2.5" />
      <path d="M26 10V22M54 10V22" stroke="#00796B" strokeWidth="2.8" strokeLinecap="round" />
      <path
        d="M40 55C40 55 29 48.2 29 41.2C29 37.8 31.7 35 35 35C37 35 38.8 36 40 37.6C41.2 36 43 35 45 35C48.3 35 51 37.8 51 41.2C51 48.2 40 55 40 55Z"
        stroke="#00796B"
        strokeWidth="2.4"
        fill="#E6F5EE"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ElderStatusBadge({ status }) {
  const s = String(status || 'visit_requested').toLowerCase();
  if (s === 'confirmed' || s === 'accepted') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#166534]">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Visit confirmed
      </span>
    );
  }
  if (s === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#166534] text-white">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Visit completed
      </span>
    );
  }
  if (s === 'reschedule_requested') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DBEAFE] text-[#1E40AF]">
        <RefreshCw className="w-3.5 h-3.5" />
        Reschedule requested
      </span>
    );
  }
  if (s === 'declined' || s === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEE2E2] text-[#B42318]">
        <XCircle className="w-3.5 h-3.5" />
        Declined
      </span>
    );
  }
  if (s === 'cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F1F5F9] text-[#52645E]">
        <XCircle className="w-3.5 h-3.5" />
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E]">
      <Clock className="w-3.5 h-3.5" />
      Awaiting facility confirmation
    </span>
  );
}

export function ElderStepIndicator({ currentStep = 1 }) {
  const steps = [
    { num: 1, label: 'Visit time' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Review' },
  ];
  return (
    <nav aria-label="Facility visit progress" className="flex items-center justify-center gap-1.5 sm:gap-5 py-3">
      {steps.map((st, idx) => {
        const done = st.num < currentStep;
        const active = st.num === currentStep;
        return (
          <div key={st.num} className="flex items-center gap-1.5 sm:gap-4">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  done || active
                    ? 'bg-[#00796B] text-white shadow-sm'
                    : 'bg-white text-[#52645E] border border-[#D9E7DF]'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : st.num}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  active || done ? 'text-[#122D24]' : 'text-[#52645E]'
                }`}
              >
                {st.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <span className="w-3 sm:w-14 h-px bg-[#D9E7DF]" aria-hidden="true" />
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function ElderBookingHeader({ cityName = 'Hyderabad' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userInitial, setUserInitial] = useState('A');

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user') || localStorage.getItem('dhub_user');
      if (raw) {
        const u = JSON.parse(raw);
        const name = String(u?.name || u?.fullName || '').trim();
        if (name) setUserInitial(name.charAt(0).toUpperCase());
      }
    } catch {}
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#D9E7DF]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-[#00796B] text-white font-extrabold text-sm flex items-center justify-center">
              D
            </span>
            <span className="text-xl font-extrabold tracking-tight text-[#00796B]">Doorstep Hub</span>
          </Link>
          <span className="hidden sm:inline-block h-5 w-px bg-[#D9E7DF]" />
          <Link
            href="/old-age-homes-elder-care"
            className="hidden sm:inline-block text-sm font-semibold text-[#123D32] hover:text-[#00796B] truncate"
          >
            Old Age Homes &amp; Elder Care
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-5 text-sm font-medium text-[#122D24]">
          <span className="inline-flex items-center gap-1.5 text-[#52645E]">
            <MapPin className="w-4 h-4 text-[#00796B]" />
            {cityName || 'Hyderabad'}
          </span>
          <Link
            href="/account/elder-care"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[#F0F9F4] text-[#122D24] transition-colors"
          >
            <Calendar className="w-4 h-4 text-[#00796B]" />
            My visits
          </Link>
          <Link
            href="/account"
            aria-label="Customer account"
            className="w-9 h-9 rounded-full bg-[#E6F5EE] border border-[#D9E7DF] text-[#00796B] font-bold flex items-center justify-center hover:bg-[#D9E7DF]"
          >
            {userInitial || <User className="w-4 h-4" />}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden w-12 h-12 rounded-md border border-[#D9E7DF] flex items-center justify-center text-[#122D24]"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#FFFCF6] border-b border-[#D9E7DF] px-4 py-3 space-y-2">
          <div className="flex items-center gap-2 text-sm text-[#52645E] py-1">
            <MapPin className="w-4 h-4 text-[#00796B]" />
            <span>{cityName || 'Hyderabad'}</span>
          </div>
          <Link
            href="/account/elder-care"
            onClick={() => setMenuOpen(false)}
            className="block py-2.5 px-3 rounded-lg bg-white border border-[#D9E7DF] text-sm font-semibold text-[#122D24]"
          >
            My Visits
          </Link>
          <Link
            href="/old-age-homes-elder-care"
            onClick={() => setMenuOpen(false)}
            className="block py-2.5 px-3 rounded-lg bg-white border border-[#D9E7DF] text-sm font-medium text-[#52645E]"
          >
            Explore Elder Care Facilities
          </Link>
        </div>
      )}
    </header>
  );
}
