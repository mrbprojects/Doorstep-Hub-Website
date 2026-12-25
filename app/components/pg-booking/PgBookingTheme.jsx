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
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { resolveProMediaUrl } from '@/lib/proApiBase';

export const PG_TOKENS = {
  primary: '#1D4ED8',
  deepBlue: '#1E40AF',
  primaryHover: '#1E3A8A',
  pageBg: '#F3F7FF',
  lightBlueBg: '#EFF6FF',
  selectedBg: '#DBEAFE',
  cardBg: '#FFFFFF',
  heading: '#0F172A',
  textMain: '#1E293B',
  textMuted: '#475569',
  border: '#DCE5F2',
  brandTeal: '#00796B',
  availableText: '#166534',
  availableBg: '#DCFCE7',
  pendingText: '#92400E',
  pendingBg: '#FEF3C7',
  unavailableText: '#B91C1C',
  unavailableBg: '#FEE2E2',
  disabledBg: '#F1F5F9',
};

export const FALLBACK_PG_IMAGE = '/images/pg-room-placeholder.jpg';

export function resolvePgImage(raw) {
  const url = resolveProMediaUrl(raw);
  return url || FALLBACK_PG_IMAGE;
}

export function CalendarIllustration({ className = 'w-20 h-20' }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      <ellipse cx="48" cy="82" rx="34" ry="7" fill="#DBEAFE" />
      <rect x="18" y="22" width="60" height="52" rx="10" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.4" />
      <path d="M18 36H78" stroke="#1D4ED8" strokeWidth="2.2" />
      <path d="M33 14V26M48 14V26M63 14V26" stroke="#1D4ED8" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="28" y="45" width="10" height="8" rx="2" fill="#DBEAFE" />
      <rect x="43" y="45" width="10" height="8" rx="2" fill="#DBEAFE" />
      <rect x="58" y="45" width="10" height="8" rx="2" fill="#DBEAFE" />
      <rect x="28" y="58" width="10" height="8" rx="2" fill="#DBEAFE" />
      <rect x="43" y="58" width="10" height="8" rx="2" fill="#1D4ED8" />
      <path d="M45.5 62L47.5 64L51 60" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M84 30L88 26M85 40H90M12 40H7" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PgStatusBadge({ status }) {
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
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#166534]">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Visit completed
      </span>
    );
  }
  if (s === 'reschedule_requested') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E]">
        <RefreshCw className="w-3.5 h-3.5" />
        Reschedule pending
      </span>
    );
  }
  if (s === 'declined' || s === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEE2E2] text-[#B91C1C]">
        <XCircle className="w-3.5 h-3.5" />
        Declined
      </span>
    );
  }
  if (s === 'cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F1F5F9] text-[#475569]">
        <XCircle className="w-3.5 h-3.5" />
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E]">
      <Clock className="w-3.5 h-3.5" />
      Awaiting owner confirmation
    </span>
  );
}

export function PgStepIndicator({ currentStep = 1 }) {
  const steps = [
    { num: 1, label: 'Visit time' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Review' },
  ];
  return (
    <nav aria-label="Property visit progress" className="flex items-center justify-center gap-1.5 sm:gap-5 py-3">
      {steps.map((st, idx) => {
        const done = st.num < currentStep;
        const active = st.num === currentStep;
        return (
          <div key={st.num} className="flex items-center gap-1.5 sm:gap-4">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  done
                    ? 'bg-[#1D4ED8] text-white'
                    : active
                    ? 'bg-[#1D4ED8] text-white shadow-sm'
                    : 'bg-white text-[#475569] border border-[#DCE5F2]'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : st.num}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  active || done ? 'text-[#0F172A]' : 'text-[#475569]'
                }`}
              >
                {st.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <span className="w-3 sm:w-14 h-px bg-[#DCE5F2]" aria-hidden="true" />
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function PgBookingHeader({ cityName = 'Hyderabad' }) {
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DCE5F2]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-[#00796B] text-white font-extrabold text-sm flex items-center justify-center">
              D
            </span>
            <span className="text-xl font-extrabold tracking-tight text-[#00796B]">Doorstep Hub</span>
          </Link>
          <span className="hidden sm:inline-block h-5 w-px bg-[#DCE5F2]" />
          <Link
            href="/pghostels"
            className="hidden sm:inline-block text-sm font-semibold text-[#1E293B] hover:text-[#1D4ED8] truncate"
          >
            PG &amp; Hostels
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-5 text-sm font-medium text-[#1E293B]">
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <MapPin className="w-4 h-4 text-[#1D4ED8]" />
            {cityName || 'Hyderabad'}
          </span>
          <Link
            href="/account/pg-hostels"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[#EFF6FF] text-[#0F172A] transition-colors"
          >
            <Calendar className="w-4 h-4 text-[#1D4ED8]" />
            My visits
          </Link>
          <Link
            href="/account"
            aria-label="Customer account"
            className="w-9 h-9 rounded-full bg-[#EFF6FF] border border-[#DCE5F2] text-[#1D4ED8] font-bold flex items-center justify-center hover:bg-[#DBEAFE]"
          >
            {userInitial || <User className="w-4 h-4" />}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden w-11 h-11 rounded-md border border-[#DCE5F2] flex items-center justify-center text-[#0F172A]"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#F3F7FF] border-b border-[#DCE5F2] px-4 py-3 space-y-2">
          <div className="flex items-center gap-2 text-sm text-[#475569] py-1">
            <MapPin className="w-4 h-4 text-[#1D4ED8]" />
            <span>{cityName || 'Hyderabad'}</span>
          </div>
          <Link
            href="/account/pg-hostels"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg bg-white border border-[#DCE5F2] text-sm font-semibold text-[#0F172A]"
          >
            My Visits
          </Link>
          <Link
            href="/pghostels"
            onClick={() => setMenuOpen(false)}
            className="block py-2 px-3 rounded-lg bg-white border border-[#DCE5F2] text-sm font-medium text-[#475569]"
          >
            Find PGs &amp; Hostels
          </Link>
        </div>
      )}
    </header>
  );
}

export function PgRoomGalleryModal({ open, images = [], title = 'Room Gallery', onClose }) {
  const [idx, setIdx] = useState(0);
  if (!open) return null;
  const list = images.length > 0 ? images : [FALLBACK_PG_IMAGE];
  const current = list[idx % list.length];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="max-w-3xl w-full bg-white rounded-lg overflow-hidden shadow-2xl border border-[#DCE5F2]">
        <div className="px-4 py-3 border-b border-[#DCE5F2] flex items-center justify-between">
          <div className="font-semibold text-sm text-[#0F172A]">
            {title} ({(idx % list.length) + 1}/{list.length})
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="w-9 h-9 rounded-lg hover:bg-[#EFF6FF] flex items-center justify-center text-[#0F172A]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="relative bg-[#F3F7FF] aspect-video flex items-center justify-center">
          <img src={current} alt={title} className="w-full h-full object-cover" />
          {list.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => setIdx((i) => (i - 1 + list.length) % list.length)}
                className="absolute left-3 w-10 h-10 rounded-full bg-white/90 text-[#0F172A] flex items-center justify-center shadow"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setIdx((i) => (i + 1) % list.length)}
                className="absolute right-3 w-10 h-10 rounded-full bg-white/90 text-[#0F172A] flex items-center justify-center shadow"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
