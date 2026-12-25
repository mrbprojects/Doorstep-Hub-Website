'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { resolveCategoryPresentation } from './categoryArtworkMap';
import styles from './professionalCategories.module.css';

export default function PetCareCategoryGrid({
  categories = [],
  selectedCategoryId = '',
  onSelectCategory,
  title = 'What Does Your Pet Need Today?',
  subtitle = '',
  fallbackHeroImage,
}) {
  return (
    <section className="w-full bg-white py-6 md:py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2149] tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-[#475467] mt-1 max-w-2xl">{subtitle}</p>
            )}
          </div>
          {selectedCategoryId && (
            <button
              type="button"
              onClick={() => onSelectCategory?.('')}
              className="text-sm font-bold text-[#D94B00] hover:underline"
            >
              Show all →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          {categories.map((cat, idx) => {
            const cid = cat._id || cat.name || String(idx);
            const active = selectedCategoryId === cid;
            const isPrimaryRow = idx < 3;
            const { imageSrc, pastelBg, altText } = resolveCategoryPresentation(
              'pet_care',
              cat,
              idx,
              fallbackHeroImage
            );
            const bgColor = pastelBg || '#EADBF9';

            return (
              <button
                key={cid}
                type="button"
                onClick={() => onSelectCategory?.(active ? '' : cid)}
                aria-pressed={active}
                style={{ background: bgColor }}
                className={`${styles.cardHover} group relative rounded-lg overflow-hidden text-left flex flex-col justify-between p-4 sm:p-5 focus:outline-none focus:ring-2 focus:ring-[#0B2149] ${
                  isPrimaryRow
                    ? 'lg:col-span-4 min-h-[180px] sm:min-h-[196px]'
                    : 'lg:col-span-3 min-h-[156px] sm:min-h-[168px]'
                } ${active ? 'ring-2 ring-[#0B2149] shadow-md' : 'border border-black/5 hover:shadow-sm'}`}
              >
                <span
                  className={`relative z-10 text-[#0B2149] font-extrabold leading-tight break-words ${
                    isPrimaryRow
                      ? 'max-w-[46%] text-lg sm:text-[20px]'
                      : 'max-w-[46%] text-base sm:text-[16px]'
                  }`}
                >
                  {cat.name}
                </span>

                <span
                  aria-hidden="true"
                  className="relative z-10 w-8 h-8 rounded-full bg-white text-[#0B2149] shadow-xs inline-flex items-center justify-center mt-3"
                >
                  <ArrowRight className={`${styles.arrowShift} w-4 h-4`} />
                </span>

                <div className="absolute right-0 top-0 bottom-0 w-[54%] pointer-events-none">
                  <Image
                    src={imageSrc}
                    alt={altText}
                    fill
                    unoptimized
                    sizes={isPrimaryRow ? '(max-width: 1024px) 54vw, 20vw' : '(max-width: 1024px) 48vw, 15vw'}
                    className={`${styles.cardImageZoom} object-contain object-right-bottom`}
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
