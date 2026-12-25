'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  FileText,
  Menu,
  X,
  Check,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from 'lucide-react';

export const SALON_TOKENS = {
  primary: '#8F003B',
  primaryHover: '#71002F',
  deepWine: '#490F29',
  pageBg: '#FFF7FA',
  softBlush: '#FDECF2',
  cardBg: '#FFFFFF',
  textPrimary: '#17121A',
  textSecondary: '#52525B',
  border: '#EADCE2',
  brandTeal: '#00796B',
  confirmedText: '#166534',
  confirmedBg: '#DCFCE7',
  pendingText: '#92400E',
  pendingBg: '#FEF3C7',
  errorText: '#B91C1C',
  errorBg: '#FEF2F2',
};

export function formatDurationLabel(mins) {
  const m = Number(mins || 0);
  if (m <= 0) return '45 min';
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  if (hrs > 0 && rem > 0) return `${hrs} hr ${rem} min`;
  if (hrs > 0) return `${hrs} hr`;
  return `${rem} min`;
}

export function formatDateChip(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { day: '', dateNum: '', month: '', full: iso };
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return {
    day: days[d.getDay()],
    dateNum: d.getDate(),
    month: months[d.getMonth()],
    year: d.getFullYear(),
    full: `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`,
  };
}

export function getNextDays(startIso, count = 5) {
  const out = [];
  const base = startIso ? new Date(`${startIso}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return out;
  for (let i = 0; i < count; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({ iso, ...formatDateChip(iso) });
  }
  return out;
}

export function parseSlotMinutes(t) {
  const m = String(t || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] || 0);
  const ap = m[3].toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

export function groupSlotsByPeriod(slots = []) {
  const morning = [];
  const afternoon = [];
  const evening = [];
  for (const s of slots) {
    const mins = parseSlotMinutes(s.time);
    if (mins == null || mins < 720) morning.push(s);
    else if (mins < 1020) afternoon.push(s);
    else evening.push(s);
  }
  return { morning, afternoon, evening };
}

export function getSalonStatusMeta(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'accepted' || s === 'confirmed') {
    return { label: 'Confirmed', bg: SALON_TOKENS.confirmedBg, color: SALON_TOKENS.confirmedText, icon: CheckCircle2 };
  }
  if (s === 'completed') {
    return { label: 'Completed', bg: SALON_TOKENS.confirmedBg, color: SALON_TOKENS.confirmedText, icon: CheckCircle2 };
  }
  if (s === 'declined') {
    return { label: 'Declined', bg: SALON_TOKENS.errorBg, color: SALON_TOKENS.errorText, icon: XCircle };
  }
  if (s === 'cancelled') {
    return { label: 'Cancelled', bg: SALON_TOKENS.errorBg, color: SALON_TOKENS.errorText, icon: XCircle };
  }
  if (s === 'reschedule_requested' || s === 'reschedule_proposed') {
    return { label: 'Reschedule pending', bg: SALON_TOKENS.pendingBg, color: SALON_TOKENS.pendingText, icon: Clock };
  }
  return { label: 'Awaiting confirmation', bg: SALON_TOKENS.pendingBg, color: SALON_TOKENS.pendingText, icon: Clock };
}

export function SalonBookingHeader({ city = 'Hyderabad', customerInitial = 'A', myRequestsHref = '/account/salons' }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#EADCE2]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/spa-salon" className="flex items-center gap-2 shrink-0">
          <Image src="/d-hub-logo.png" alt="Doorstep Hub" width={40} height={32} className="h-8 w-auto" />
          <span className="text-lg font-bold tracking-tight text-[#00796B]">Doorstep Hub</span>
        </Link>

        <div className="hidden md:flex items-center gap-5 text-sm font-medium text-[#17121A]">
          <span className="inline-flex items-center gap-1.5 text-[#52525B]">
            <MapPin className="w-4 h-4 text-[#00796B]" />
            <span>{city}</span>
          </span>
          <Link href={myRequestsHref} className="inline-flex items-center gap-1.5 hover:text-[#8F003B] transition">
            <FileText className="w-4 h-4 text-[#52525B]" />
            <span>My requests</span>
          </Link>
          <Link
            href={myRequestsHref}
            aria-label="Customer account"
            className="w-9 h-9 rounded-full bg-[#8F003B] text-white font-bold text-sm flex items-center justify-center"
          >
            {customerInitial}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden w-10 h-10 rounded-lg border border-[#EADCE2] flex items-center justify-center text-[#17121A]"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-[#EADCE2] px-4 py-3 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-[#52525B] py-1">
            <MapPin className="w-4 h-4 text-[#00796B]" /> {city}
          </div>
          <Link href={myRequestsHref} className="block py-2 font-semibold text-[#17121A]" onClick={() => setMenuOpen(false)}>
            My requests
          </Link>
          <Link href="/spa-salon" className="block py-2 text-[#52525B]" onClick={() => setMenuOpen(false)}>
            Browse Unisex Salons
          </Link>
        </div>
      )}
    </header>
  );
}

export function SalonStepIndicator({ currentStep = 1 }) {
  const steps = [
    { num: 1, label: 'Schedule' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Review' },
  ];

  return (
    <nav aria-label="Booking progress" className="flex items-center justify-center gap-3 sm:gap-6 py-3">
      {steps.map((s, idx) => {
        const done = currentStep > s.num;
        const active = currentStep === s.num;
        return (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition ${
                  done || active
                    ? 'bg-[#8F003B] text-white'
                    : 'bg-white border border-[#EADCE2] text-[#52525B]'
                }`}
              >
                {done ? <Check className="w-4 h-4" /> : s.num}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  active ? 'text-[#490F29]' : done ? 'text-[#17121A]' : 'text-[#52525B]'
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`h-[1.5px] w-8 sm:w-16 ${currentStep > s.num ? 'bg-[#8F003B]' : 'bg-[#EADCE2]'}`} />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function SalonStatusBadge({ status }) {
  const meta = getSalonStatusMeta(status);
  const Icon = meta.icon || AlertCircle;
  return (
    <span
      style={{ backgroundColor: meta.bg, color: meta.color }}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
    >
      <Icon className="w-3.5 h-3.5" />
      {meta.label}
    </span>
  );
}
