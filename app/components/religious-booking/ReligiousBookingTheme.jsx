'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin,
  ClipboardList,
  User,
  Menu,
  X,
  Check,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { API_ORIGIN, resolveProMediaUrl } from '@/lib/proApiBase';

export const RELIGIOUS_TOKENS = {
  primary: '#943407',
  sienna: '#893410',
  primaryHover: '#702508',
  heading: '#451A0A',
  pageBg: '#FFFBF3',
  ivoryBg: '#FFF8EB',
  selectedBg: '#FFF0D5',
  cardBg: '#FFFFFF',
  gold: '#B7791F',
  goldDecor: '#D4A13B',
  textMain: '#241A15',
  textMuted: '#57534E',
  border: '#E8DDC9',
  brandTeal: '#00796B',
  confirmedText: '#166534',
  confirmedBg: '#DCFCE7',
  pendingText: '#92400E',
  pendingBg: '#FEF3C7',
  danger: '#B91C1C',
  disabledBg: '#F5F5F4',
};

export const FALLBACK_SPIRITUAL_IMAGE = '/images/religious-kalash-diya.jpg';

export function resolveReligiousImage(raw) {
  const url = resolveProMediaUrl(raw);
  return url || FALLBACK_SPIRITUAL_IMAGE;
}

export function LotusIcon({ className = 'w-5 h-5', color = '#B7791F' }) {
  return (
    <svg viewBox="0 0 32 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 3C13.5 7 12.5 11 16 16C19.5 11 18.5 7 16 3Z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 16C11.5 14.5 8 11 7 7C10.5 7.5 13.5 10 16 16Z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 16C20.5 14.5 24 11 25 7C21.5 7.5 18.5 10 16 16Z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 16.5C11 17 6 15.5 3.5 12.5C6.5 12 10 13.5 16 16.5Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 16.5C21 17 26 15.5 28.5 12.5C25.5 12 22 13.5 16 16.5Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7 20H25" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function DiyaIllustration({ className = 'w-14 h-12' }) {
  return (
    <svg viewBox="0 0 64 52" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 6C29.5 10.5 28.5 14 32 18C35.5 14 34.5 10.5 32 6Z"
        fill="#F59E0B"
        stroke="#B7791F"
        strokeWidth="1.5"
      />
      <path d="M32 18V22" stroke="#943407" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M14 25C14 34.5 22 40 32 40C42 40 50 34.5 50 25H14Z"
        fill="#D4A13B"
        stroke="#943407"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M22 44H42" stroke="#B7791F" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M18 14L14 11M46 14L50 11M32 2V4" stroke="#D4A13B" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function ReligiousLotusDivider({ label = 'Religious Services', centered = false }) {
  return (
    <div className={`flex items-center gap-3 ${centered ? 'justify-center' : ''}`}>
      {centered && <span className="h-px flex-1 max-w-[120px] bg-[#D4A13B]/50" />}
      <div className="flex items-center gap-2 text-[#451A0A] font-serif font-semibold text-base">
        <LotusIcon className="w-5 h-5" />
        <span>{label}</span>
      </div>
      <span className={`h-px flex-1 ${centered ? 'max-w-[120px]' : ''} bg-[#D4A13B]/50`} />
    </div>
  );
}

export function ReligiousStatusBadge({ status }) {
  const s = String(status || 'awaiting_confirmation').toLowerCase();
  if (s === 'confirmed' || s === 'accepted') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#166534] border border-[#166534]/20">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Confirmed
      </span>
    );
  }
  if (s === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#166534] border border-[#166534]/20">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Completed
      </span>
    );
  }
  if (s === 'reschedule_requested') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#B7791F]/30">
        <RefreshCw className="w-3.5 h-3.5" />
        Reschedule requested
      </span>
    );
  }
  if (s === 'declined' || s === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEE2E2] text-[#B91C1C] border border-[#B91C1C]/20">
        <XCircle className="w-3.5 h-3.5" />
        Declined
      </span>
    );
  }
  if (s === 'cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F5F5F4] text-[#57534E] border border-[#E8DDC9]">
        <XCircle className="w-3.5 h-3.5" />
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#D4A13B]/40">
      <Clock className="w-3.5 h-3.5" />
      Awaiting confirmation
    </span>
  );
}

export function ReligiousStepIndicator({ currentStep = 1 }) {
  const steps = [
    { num: 1, label: 'Schedule' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Review' },
  ];
  return (
    <nav aria-label="Pooja booking progress" className="flex items-center justify-center gap-1.5 sm:gap-5 py-3">
      {steps.map((st, idx) => {
        const done = st.num < currentStep;
        const active = st.num === currentStep;
        return (
          <div key={st.num} className="flex items-center gap-1.5 sm:gap-4">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  done
                    ? 'bg-[#166534] text-white'
                    : active
                    ? 'bg-[#943407] text-white shadow-sm'
                    : 'bg-white text-[#57534E] border border-[#E8DDC9]'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : st.num}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  active ? 'text-[#943407]' : done ? 'text-[#166534]' : 'text-[#57534E]'
                }`}
              >
                {st.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <span className="w-3 sm:w-14 h-px bg-[#D4A13B]/50" aria-hidden="true" />
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function ReligiousBookingHeader({ cityName = 'Hyderabad' }) {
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E8DDC9]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-[#00796B] text-white font-extrabold text-sm flex items-center justify-center">
              D
            </span>
            <span className="text-xl font-extrabold tracking-tight text-[#00796B]">Doorstep Hub</span>
          </Link>
          <span className="hidden sm:inline-block h-5 w-px bg-[#E8DDC9]" />
          <Link
            href="/religious-services"
            className="hidden sm:inline-block text-sm font-medium text-[#451A0A] hover:text-[#943407] truncate"
          >
            Religious Services
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-5 text-sm font-medium text-[#241A15]">
          <span className="inline-flex items-center gap-1.5 text-[#57534E]">
            <MapPin className="w-4 h-4 text-[#943407]" />
            {cityName || 'Hyderabad'}
          </span>
          <Link
            href="/account/religious-services"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[#FFF0D5] text-[#451A0A] transition-colors"
          >
            <ClipboardList className="w-4 h-4 text-[#943407]" />
            My requests
          </Link>
          <Link
            href="/account"
            aria-label="Customer account"
            className="w-9 h-9 rounded-full bg-[#FFF0D5] border border-[#E8DDC9] text-[#943407] font-bold flex items-center justify-center hover:bg-[#FFE4B8]"
          >
            {userInitial || <User className="w-4 h-4" />}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden w-11 h-11 rounded-md border border-[#E8DDC9] flex items-center justify-center text-[#451A0A]"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#FFFBF3] border-b border-[#E8DDC9] px-4 py-3 space-y-2">
          <div className="flex items-center gap-2 text-sm text-[#57534E] py-1">
            <MapPin className="w-4 h-4 text-[#943407]" />
            <span>{cityName || 'Hyderabad'}</span>
          </div>
          <Link
            href="/account/religious-services"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg bg-white border border-[#E8DDC9] text-sm font-semibold text-[#451A0A]"
          >
            My Pooja Requests
          </Link>
          <Link
            href="/religious-services"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg bg-white border border-[#E8DDC9] text-sm font-medium text-[#57534E]"
          >
            Explore Religious Services
          </Link>
        </div>
      )}
    </header>
  );
}

export async function fetchCustomerSavedAddresses() {
  try {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('authToken') ||
      localStorage.getItem('dhub_token') ||
      '';
    if (!token) return [];
    const res = await fetch(`${API_ORIGIN}/v1/dhubApi/app/user/addresses`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}
