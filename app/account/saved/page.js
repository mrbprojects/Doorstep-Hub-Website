'use client';

import React from 'react';
import Link from 'next/link';
import { Bookmark, Trash2 } from 'lucide-react';
import { useSavedBusinesses } from '@/components/professional/ProfessionalSharedModals';

export default function SavedBusinessesPage() {
  const { saved, toggleSave } = useSavedBusinesses();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h1 className="text-xl font-extrabold text-gray-900">Saved Businesses</h1>
        <p className="text-xs text-gray-500 mt-0.5">Shortlisted Elder Care, PG &amp; Hostels, Salons, Pet Care, and Religious providers.</p>
      </div>
      {saved.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
          <Bookmark className="w-8 h-8 text-[#037166] mx-auto mb-2" />
          <p className="font-bold text-gray-900">No saved businesses yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {saved.map((b) => (
            <div key={b._id} className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-gray-900">{b.name}</p>
                <p className="text-xs text-gray-500">{b.city} • {b.vertical}</p>
                {b.slug && <Link href={`/b/${b.slug}`} className="text-xs font-bold text-[#037166] hover:underline">Open Profile</Link>}
              </div>
              <button type="button" onClick={() => toggleSave(b)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
