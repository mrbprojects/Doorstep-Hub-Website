'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import TempleArchFrame from './TempleArchFrame';
import { resolveCategoryPresentation } from './categoryArtworkMap';
import styles from './professionalCategories.module.css';

function LotusDivider() {
  return (
    <div className="flex items-center justify-center gap-3 mt-2.5" aria-hidden="true">
      <span className="w-16 sm:w-24 h-[1.5px] bg-[#C9953B]" />
      <svg width="28" height="18" viewBox="0 0 28 18" fill="none">
        <path
          d="M14 2C11.5 6 11.5 10.5 14 14C16.5 10.5 16.5 6 14 2Z"
          stroke="#C9953B"
          strokeWidth="1.5"
          fill="#FAF3E8"
        />
        <path
          d="M14 14C9.5 12 6.5 9 5.5 5.5C9.5 6 12 8.5 14 14Z"
          stroke="#C9953B"
          strokeWidth="1.5"
          fill="#FAF3E8"
        />
        <path
          d="M14 14C18.5 12 21.5 9 22.5 5.5C18.5 6 16 8.5 14 14Z"
          stroke="#C9953B"
          strokeWidth="1.5"
          fill="#FAF3E8"
        />
        <path d="M8 16H20" stroke="#C9953B" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="w-16 sm:w-24 h-[1.5px] bg-[#C9953B]" />
    </div>
  );
}

function SideOrnament({ flip = false }) {
  return (
    <svg
      width="32"
      height="54"
      viewBox="0 0 32 54"
      fill="none"
      aria-hidden="true"
      className={`hidden xl:block shrink-0 opacity-85 ${flip ? 'scale-x-[-1]' : ''}`}
    >
      <path d="M6 27C14 21 20 14 24 6C20 18 16 23 8 27Z" fill="#E3974F" />
      <path d="M6 27C14 33 20 40 24 48C20 36 16 31 8 27Z" fill="#E3974F" />
      <path d="M12 27C18 24 23 20 28 15C24 22 20 25 12 27Z" fill="#C9735B" />
      <path d="M12 27C18 30 23 34 28 39C24 32 20 29 12 27Z" fill="#C9735B" />
      <circle cx="4" cy="27" r="2.2" fill="#C9953B" />
    </svg>
  );
}

export default function ReligiousCategoryGrid({
  categories = [],
  selectedCategoryId = '',
  onSelectCategory,
  title = 'Explore Traditional Poojas & Vedic Ceremonies',
  subtitle = '',
  fallbackHeroImage,
}) {
  return (
    <section className="w-full bg-[#FAF3E8] py-6 md:py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-5">
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-serif font-bold text-[#4A1C0F] tracking-tight">
              {title}
            </h2>
            {selectedCategoryId && (
              <button
                type="button"
                onClick={() => onSelectCategory?.('')}
                className="text-sm font-bold text-[#922B12] hover:underline"
              >
                Show all →
              </button>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-[#5C3A2E] mt-1.5 max-w-2xl">{subtitle}</p>
          )}
          <LotusDivider />
        </div>

        <div className="flex items-center justify-center gap-4">
          <SideOrnament />
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7 max-w-[1220px] mx-auto">
            {categories.map((cat, idx) => {
              const cid = cat._id || cat.name || String(idx);
              const active = selectedCategoryId === cid;
              const { imageSrc } = resolveCategoryPresentation(
                'religious_services',
                cat,
                idx,
                fallbackHeroImage
              );

              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => onSelectCategory?.(active ? '' : cid)}
                  aria-pressed={active}
                  className={`${styles.cardHover} group flex flex-col items-center text-center focus:outline-none focus:ring-2 focus:ring-[#922B12] rounded-xl p-1`}
                >
                  <TempleArchFrame
                    src={imageSrc}
                    alt={cat.name || 'Religious ceremony'}
                    active={active}
                  />
                  <div className="mt-3 flex items-center justify-center gap-1.5 px-1">
                    <span className="font-serif font-semibold text-[#4A1C0F] text-sm sm:text-[17px] leading-snug break-words">
                      {cat.name}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className={`${styles.arrowShift} w-4 h-4 text-[#D47A1E] shrink-0`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
          <SideOrnament flip />
        </div>
      </div>
    </section>
  );
}
