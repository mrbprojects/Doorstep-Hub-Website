'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { resolveCategoryPresentation } from './categoryArtworkMap';
import styles from './professionalCategories.module.css';

export default function SalonCategoryGrid({
  categories = [],
  selectedCategoryId = '',
  onSelectCategory,
  title = "Explore Unisex, Women's & Men's Salon Services",
  subtitle = '',
  fallbackHeroImage,
}) {
  return (
    <section className="w-full bg-white py-6 md:py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#421020] tracking-tight">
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
              className="text-sm font-bold text-[#800B37] hover:underline"
            >
              Show all →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((cat, idx) => {
            const cid = cat._id || cat.name || String(idx);
            const active = selectedCategoryId === cid;
            const { imageSrc, pastelBg } = resolveCategoryPresentation(
              'unisex_salons',
              cat,
              idx,
              fallbackHeroImage
            );
            const bgColor = pastelBg || '#F2D6D2';

            return (
              <button
                key={cid}
                type="button"
                onClick={() => onSelectCategory?.(active ? '' : cid)}
                aria-pressed={active}
                style={{ backgroundColor: bgColor }}
                className={`${styles.cardHover} group relative min-h-[200px] sm:min-h-[228px] rounded-lg overflow-hidden text-left flex items-center p-5 sm:p-6 focus:outline-none focus:ring-2 focus:ring-[#800B37] ${
                  active ? 'ring-2 ring-[#800B37] shadow-md' : 'border border-black/5 hover:shadow-sm'
                }`}
              >
                <div className="relative z-10 max-w-[46%] flex flex-col justify-center gap-4">
                  <span className="font-serif font-bold text-[#421020] text-2xl sm:text-[27px] leading-[1.12] break-words">
                    {cat.name}
                  </span>
                  <span className={`${styles.exploreUnderline} text-[#421020] text-sm font-medium w-fit`}>
                    <span>Explore</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>

                <div
                  className="absolute right-0 top-0 bottom-0 w-[56%] pointer-events-none"
                  style={{
                    WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 18%, black 100%)',
                    maskImage: 'linear-gradient(to right, transparent 0%, black 18%, black 100%)',
                  }}
                >
                  <Image
                    src={imageSrc}
                    alt={cat.name || 'Salon service'}
                    fill
                    sizes="(max-width: 768px) 55vw, 22vw"
                    className={`${styles.cardImageZoom} object-cover object-top`}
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
