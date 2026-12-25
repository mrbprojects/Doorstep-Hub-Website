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
  PawPrint,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { API_ORIGIN, resolveProMediaUrl } from '@/lib/proApiBase';

export const PET_TOKENS = {
  primary: '#C2410C',
  primaryHover: '#9A3412',
  deepOrange: '#9A3412',
  mainBg: '#FFFAF3',
  softPeach: '#FFF1E5',
  selectedBg: '#FFEDD5',
  cardBg: '#FFFFFF',
  heading: '#0F172A',
  textPrimary: '#1E293B',
  textSecondary: '#475569',
  border: '#E7DED5',
  brandTeal: '#00796B',
  confirmedText: '#166534',
  confirmedBg: '#DCFCE7',
  pendingText: '#92400E',
  pendingBg: '#FEF3C7',
  errorText: '#B91C1C',
  errorBg: '#FEF2F2',
};

export function formatPetDuration(mins) {
  const m = Number(mins || 0);
  if (m <= 0) return '45 min';
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  if (hrs > 0 && rem > 0) return `${hrs} hr ${rem} min`;
  if (hrs > 0) return `${hrs} hr`;
  return `${rem} min`;
}

export function formatPetDateChip(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { day: '', dateNum: '', month: '', year: '', full: iso };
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

export function getPetNextDays(startIso, count = 4) {
  const out = [];
  const base = startIso ? new Date(`${startIso}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return out;
  for (let i = 0; i < count; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({ iso, ...formatPetDateChip(iso) });
  }
  return out;
}

export function parsePetSlotMinutes(t) {
  const m = String(t || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] || 0);
  const ap = m[3].toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

export function groupPetSlots(slots = []) {
  const morning = [];
  const afternoon = [];
  const evening = [];
  for (const s of slots) {
    const mins = parsePetSlotMinutes(s.time);
    if (mins == null || mins < 720) morning.push(s);
    else if (mins < 1020) afternoon.push(s);
    else evening.push(s);
  }
  return { morning, afternoon, evening };
}

export function getPetStatusMeta(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'accepted' || s === 'confirmed') {
    return { label: 'Confirmed', bg: PET_TOKENS.confirmedBg, color: PET_TOKENS.confirmedText, icon: CheckCircle2 };
  }
  if (s === 'completed') {
    return { label: 'Completed', bg: PET_TOKENS.confirmedBg, color: PET_TOKENS.confirmedText, icon: CheckCircle2 };
  }
  if (s === 'declined') {
    return { label: 'Declined', bg: PET_TOKENS.errorBg, color: PET_TOKENS.errorText, icon: XCircle };
  }
  if (s === 'cancelled') {
    return { label: 'Cancelled', bg: PET_TOKENS.errorBg, color: PET_TOKENS.errorText, icon: XCircle };
  }
  if (s === 'reschedule_requested' || s === 'reschedule_proposed') {
    return { label: 'Reschedule pending', bg: PET_TOKENS.pendingBg, color: PET_TOKENS.pendingText, icon: Clock };
  }
  return { label: 'Awaiting confirmation', bg: PET_TOKENS.pendingBg, color: PET_TOKENS.pendingText, icon: Clock };
}

export function PetStatusBadge({ status }) {
  const meta = getPetStatusMeta(status);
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

export function PetBookingHeader({ city = 'Hyderabad', customerInitial = 'A', myRequestsHref = '/account/pet-care' }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E7DED5]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/pet-care" className="flex items-center gap-2">
            <Image src="/d-hub-logo.png" alt="Doorstep Hub" width={40} height={32} className="h-8 w-auto" />
            <span className="text-lg font-bold tracking-tight text-[#00796B]">Doorstep Hub</span>
          </Link>
          <span className="hidden sm:inline-block h-5 w-[1px] bg-[#E7DED5]" />
          <span className="hidden sm:inline-block text-xs font-semibold text-[#475569]">Pet Care &amp; Salons</span>
        </div>

        <div className="hidden md:flex items-center gap-5 text-sm font-medium text-[#1E293B]">
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <MapPin className="w-4 h-4 text-[#00796B]" />
            <span>{city}</span>
          </span>
          <Link href={myRequestsHref} className="inline-flex items-center gap-1.5 hover:text-[#C2410C] transition">
            <FileText className="w-4 h-4 text-[#475569]" />
            <span>My requests</span>
          </Link>
          <Link
            href={myRequestsHref}
            aria-label="Customer account"
            className="w-9 h-9 rounded-full bg-[#FFF1E5] border border-[#E7DED5] text-[#C2410C] font-bold text-sm flex items-center justify-center"
          >
            {customerInitial}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden w-10 h-10 rounded-lg border border-[#E7DED5] flex items-center justify-center text-[#0F172A]"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-[#E7DED5] px-4 py-3 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-[#475569] py-1">
            <MapPin className="w-4 h-4 text-[#00796B]" /> {city}
          </div>
          <Link href={myRequestsHref} className="block py-2 font-semibold text-[#0F172A]" onClick={() => setMenuOpen(false)}>
            My requests
          </Link>
          <Link href="/pet-care" className="block py-2 text-[#475569]" onClick={() => setMenuOpen(false)}>
            Browse Pet Care &amp; Salons
          </Link>
        </div>
      )}
    </header>
  );
}

export function PetStepIndicator({ currentStep = 1 }) {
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
                  done
                    ? 'bg-[#166534] text-white'
                    : active
                    ? 'bg-[#C2410C] text-white'
                    : 'bg-white border border-[#E7DED5] text-[#475569]'
                }`}
              >
                {done ? <Check className="w-4 h-4" /> : s.num}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  active ? 'text-[#9A3412]' : done ? 'text-[#0F172A]' : 'text-[#475569]'
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`h-[1.5px] w-8 sm:w-16 ${currentStep > s.num ? 'bg-[#166534]' : 'bg-[#E7DED5]'}`} />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function PetProfileAvatar({ pet, sizeClass = 'w-12 h-12' }) {
  const img = resolveProMediaUrl(pet?.photo || pet?.image || '');
  if (img) {
    return (
      <img
        src={img}
        alt={pet?.name || 'Pet'}
        className={`${sizeClass} rounded-full object-cover border border-[#E7DED5] shrink-0`}
      />
    );
  }
  return (
    <div className={`${sizeClass} rounded-full bg-[#FFEDD5] border border-[#E7DED5] flex items-center justify-center shrink-0`}>
      <PawPrint className="w-5 h-5 text-[#C2410C]" />
    </div>
  );
}

export function PetSelectorModal({ open, pets = [], selectedPetId, onSelect, onOpenAdd, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pet-select-title"
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-lg sm:rounded-lg border border-[#E7DED5] shadow-xl p-5 sm:p-6 space-y-4"
        style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="flex items-center justify-between">
          <h2 id="pet-select-title" className="text-xl font-bold text-[#0F172A]">Select pet for this booking</h2>
          <button type="button" onClick={onClose} aria-label="Close pet selector" className="w-9 h-9 rounded-lg hover:bg-[#FFF1E5] flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 max-h-72 overflow-y-auto">
          {pets.length === 0 ? (
            <p className="text-sm text-[#475569] py-4 text-center">No saved pets yet. Add your pet to personalise grooming &amp; sizing.</p>
          ) : (
            pets.map((p) => {
              const active = String(p._id) === String(selectedPetId);
              return (
                <button
                  key={p._id}
                  type="button"
                  onClick={() => { onSelect(p); onClose(); }}
                  className={`w-full flex items-center gap-3 p-3 rounded-md border text-left transition ${
                    active ? 'bg-[#FFF1E5] border-[#C2410C]' : 'bg-white border-[#E7DED5] hover:border-[#C2410C]'
                  }`}
                >
                  <PetProfileAvatar pet={p} sizeClass="w-11 h-11" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#0F172A] truncate">{p.name}</p>
                    <p className="text-xs text-[#475569] truncate">
                      {[p.species || p.type || 'Dog', p.breed, p.size].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  {active && <CheckCircle2 className="w-5 h-5 text-[#C2410C] shrink-0" />}
                </button>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={() => { onClose(); onOpenAdd(); }}
          className="w-full py-3 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add new pet
        </button>
      </div>
    </div>
  );
}

export function AddPetModal({ open, onClose, onSaved }) {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('Dog');
  const [breed, setBreed] = useState('');
  const [size, setSize] = useState('Medium');
  const [age, setAge] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Pet name is required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const token = typeof window !== 'undefined' ? (localStorage.getItem('token') || localStorage.getItem('authToken') || '') : '';
      let savedPet = null;

      if (token) {
        const res = await fetch(`${API_ORIGIN}/v1/dhubApi/app/user/pets`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            name: name.trim(),
            species,
            breed: breed.trim(),
            size,
            age: age.trim(),
            notes: notes.trim(),
          }),
        });
        const json = await res.json();
        if (json?.success && json?.data) savedPet = json.data;
        else if (!res.ok) throw new Error(json?.message || 'Unable to save pet');
      }

      if (!savedPet) {
        // Guest session pet saved locally for seamless booking (migrates upon login via /app/user/pets/migrate)
        savedPet = {
          _id: `guest-pet-${Date.now()}`,
          name: name.trim(),
          species,
          breed: breed.trim() || (species === 'Cat' ? 'Domestic Shorthair' : 'Mixed Breed'),
          size,
          age: age.trim(),
          notes: notes.trim(),
          isLocalDraft: true,
        };
        try {
          const existing = JSON.parse(localStorage.getItem('dhub_guest_pets') || '[]');
          localStorage.setItem('dhub_guest_pets', JSON.stringify([savedPet, ...existing]));
        } catch {}
      }

      onSaved?.(savedPet);
      setName('');
      setBreed('');
      setAge('');
      setNotes('');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save pet.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-pet-title"
    >
      <form
        onSubmit={handleSave}
        className="w-full sm:max-w-md bg-white rounded-t-lg sm:rounded-lg border border-[#E7DED5] shadow-xl p-5 sm:p-6 space-y-4"
        style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="flex items-center justify-between">
          <h2 id="add-pet-title" className="text-xl font-bold text-[#0F172A]">Add pet profile</h2>
          <button type="button" onClick={onClose} aria-label="Close modal" className="w-9 h-9 rounded-lg hover:bg-[#FFF1E5] flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-md bg-[#FEF2F2] border border-[#FCA5A5] px-3 py-2 text-xs text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label htmlFor="add-pet-name" className="block text-xs font-bold text-[#1E293B] mb-1">Pet name *</label>
            <input
              id="add-pet-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bruno"
              className="w-full rounded-md border border-[#E7DED5] px-3 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="add-pet-species" className="block text-xs font-bold text-[#1E293B] mb-1">Pet type *</label>
              <select
                id="add-pet-species"
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
                className="w-full rounded-md border border-[#E7DED5] bg-white px-3 py-2.5 text-sm"
              >
                <option value="Dog">Dog</option>
                <option value="Cat">Cat</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="add-pet-size" className="block text-xs font-bold text-[#1E293B] mb-1">Pet size</label>
              <select
                id="add-pet-size"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full rounded-md border border-[#E7DED5] bg-white px-3 py-2.5 text-sm"
              >
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="add-pet-breed" className="block text-xs font-bold text-[#1E293B] mb-1">Breed</label>
              <input
                id="add-pet-breed"
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="e.g. Golden Retriever"
                className="w-full rounded-md border border-[#E7DED5] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="add-pet-age" className="block text-xs font-bold text-[#1E293B] mb-1">Age</label>
              <input
                id="add-pet-age"
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 2 yrs"
                className="w-full rounded-md border border-[#E7DED5] px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="add-pet-notes" className="block text-xs font-bold text-[#1E293B] mb-1">Grooming notes (optional)</label>
            <input
              id="add-pet-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Gentle dryer, sensitive paws"
              className="w-full rounded-md border border-[#E7DED5] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button type="button" onClick={onClose} className="flex-1 py-3 rounded-md border border-[#E7DED5] text-sm font-bold text-[#1E293B]">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="flex-1 py-3 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold">
            {saving ? 'Saving...' : 'Save pet'}
          </button>
        </div>
      </form>
    </div>
  );
}
