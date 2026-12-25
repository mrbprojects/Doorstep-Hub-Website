'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { resolveCategoryPresentation } from './categoryArtworkMap';
import styles from './professionalCategories.module.css';

export default function ElderCareCategoryGrid({
  categories = [],
  selectedCategoryId = '',
  onSelectCategory,
  onShowAll,
  title = 'Explore Senior & Elder Care Options',
  subtitle = '',
  fallbackHeroImage,
}) {
  return (
    <section className="w-full bg-white py-6 md:py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-5">
          <span className="inline-flex items-center px-3 py-0.5 rounded bg-[#DCF7E2] text-[#103D25] text-xs font-bold tracking-wide mb-2">
            Elder Care
          </span>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#103D25] tracking-tight">
              {title}
            </h2>
            {(selectedCategoryId || onShowAll) && (
              <button
                type="button"
                onClick={() => (onShowAll ? onShowAll() : onSelectCategory?.(''))}
                className="text-sm font-bold text-[#155C31] hover:underline"
              >
                Show all →
              </button>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-[#475467] mt-1.5 max-w-2xl">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {categories.map((cat, idx) => {
            const cid = cat._id || cat.name || String(idx);
            const active = selectedCategoryId === cid;
            const { imageSrc } = resolveCategoryPresentation('elder_care', cat, idx, fallbackHeroImage);

            return (
              <button
                key={cid}
                type="button"
                onClick={() => onSelectCategory?.(active ? '' : cid)}
                aria-pressed={active}
                className={`${styles.cardHover} group flex items-center gap-3 p-2 rounded-md bg-white text-left focus:outline-none focus:ring-2 focus:ring-[#155C31] ${
                  active
                    ? 'border-2 border-[#155C31] bg-[#F3FAF5] shadow-sm'
                    : 'border border-[#BBE0C6] hover:border-[#6DB888] hover:shadow-sm'
                }`}
              >
                <div className="relative w-[48%] aspect-[230/242] rounded overflow-hidden shrink-0 bg-[#EBF5EE]">
                  <Image
                    src={imageSrc}
                    alt={cat.name || 'Elder care option'}
                    fill
                    sizes="(max-width: 640px) 44vw, (max-width: 1024px) 24vw, 14vw"
                    className={`${styles.cardImageZoom} object-cover object-center`}
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-center gap-2.5 pr-1">
                  <span className="text-[#103D25] font-bold text-sm sm:text-[15px] leading-snug break-words">
                    {cat.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 rounded-full bg-[#DCF7E2] text-[#155C31] inline-flex items-center justify-center shrink-0"
                  >
                    <ArrowRight className={`${styles.arrowShift} w-3.5 h-3.5`} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
