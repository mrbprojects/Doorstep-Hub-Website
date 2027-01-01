'use client';

import React from 'react';
import Link from 'next/link';
import { Bookmark, Trash2 } from 'lucide-react';
import { useSavedBusinesses } from '@/components/professional/ProfessionalSharedModals';

export default function SavedBusinessesPage() {
  const { saved, toggleSave } = useSavedBusinesses();

  return (
    <div className="space-y-3.5">
      <div className="bg-white rounded-[7px] border border-[#C6D8DA] border-t-[3px] border-t-[#064846] px-4 py-3 shadow-xs">
        <h1 className="text-lg font-extrabold text-[#0F172A]">Saved Businesses</h1>
        <p className="text-xs text-[#475569] mt-0.5">Shortlisted Elder Care, PG &amp; Hostels, Salons, Pet Care, and Religious providers.</p>
      </div>
      {saved.length === 0 ? (
        <div className="bg-white rounded-[7px] border border-[#C6D8DA] p-8 text-center shadow-xs">
          <Bookmark className="w-8 h-8 text-[#00796B] mx-auto mb-2" />
          <p className="font-bold text-sm text-[#0F172A]">No saved businesses yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {saved.map((b) => (
            <div key={b._id} className="bg-white rounded-[7px] border border-[#C6D8DA] p-3.5 flex items-center justify-between gap-3 shadow-xs">
              <div>
                <p className="font-bold text-sm text-[#0F172A]">{b.name}</p>
                <p className="text-xs text-[#475569]">{b.city} • {b.vertical}</p>
                {b.slug && <Link href={`/b/${b.slug}`} className="text-xs font-bold text-[#064846] hover:underline">Open Profile</Link>}
              </div>
              <button type="button" onClick={() => toggleSave(b)} className="p-2 rounded-[5px] text-red-600 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
