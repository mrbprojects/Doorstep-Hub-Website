'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { resolveCategoryPresentation } from './categoryArtworkMap';
import styles from './professionalCategories.module.css';

export default function PgHostelCategoryGrid({
  categories = [],
  selectedCategoryId = '',
  onSelectCategory,
  title = 'Browse Verified PG, Hostels & Co-Living Stays',
  subtitle = '',
  fallbackHeroImage,
}) {
  return (
    <section className="w-full bg-[#EEF5FF] py-6 md:py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2050] tracking-tight">
              {title}
            </h2>
            <div className="w-14 h-1 bg-[#1D5BFF] rounded-sm mt-1.5" />
            {subtitle && (
              <p className="text-sm text-[#475467] mt-2 max-w-2xl">{subtitle}</p>
            )}
          </div>
          {selectedCategoryId && (
            <button
              type="button"
              onClick={() => onSelectCategory?.('')}
              className="text-sm font-bold text-[#1D5BFF] hover:underline"
            >
              Show all →
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {categories.map((cat, idx) => {
            const cid = cat._id || cat.name || String(idx);
            const active = selectedCategoryId === cid;
            const { imageSrc } = resolveCategoryPresentation('pg_hostels', cat, idx, fallbackHeroImage);

            return (
              <button
                key={cid}
                type="button"
                onClick={() => onSelectCategory?.(active ? '' : cid)}
                aria-pressed={active}
                className={`${styles.cardHover} group flex flex-col rounded-lg overflow-hidden bg-white text-left focus:outline-none focus:ring-2 focus:ring-[#1D5BFF] ${
                  active
                    ? 'border-2 border-[#1D5BFF] shadow-md'
                    : 'border border-[#D8E5FA] shadow-xs hover:border-[#93B4F8] hover:shadow-sm'
                }`}
              >
                <div className="relative w-full aspect-[472/268] bg-[#E3EEFE] overflow-hidden">
                  <Image
                    src={imageSrc}
                    alt={cat.name || 'PG & Hostel stay option'}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 46vw, 22vw"
                    className={`${styles.cardImageZoom} object-cover object-center scale-[1.03]`}
                  />
                </div>

                <div className="w-full px-3.5 sm:px-4 py-3 sm:py-3.5 bg-white flex items-center justify-between gap-2 min-h-[54px]">
                  <span className="text-[#0B2050] font-bold text-xs sm:text-[15px] leading-snug break-words">
                    {cat.name}
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className={`${styles.arrowShift} w-4 h-4 text-[#1D5BFF] shrink-0`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
