'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, MapPin, Wrench, HelpCircle } from 'lucide-react';
import {
  ALL_SERVICE_CITIES,
  CORE_APPLIANCE_LINKS,
  getSeoFaqs,
} from '@/lib/seo/categorySeoRegistry';

export function SeoInternalLinksSection({ serviceName = 'Appliance Repair', cityName = '' }) {
  const [openIndex, setOpenIndex] = useState(0);
  const faqs = getSeoFaqs({ name: serviceName, cityName });

  return (
    <section
      aria-label="Frequently Asked Questions and Service Locations"
      className="border-t border-gray-100 bg-gray-50/60 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Visible FAQ Section (mirrors FAQPage JSON-LD) */}
        <div>
          <div className="mb-5 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#037166]" />
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Frequently Asked Questions — {serviceName}{cityName ? ` in ${cityName}` : ''}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-xl border border-gray-200/80 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-gray-900 hover:bg-gray-50/70 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${
                        isOpen ? 'rotate-180 text-[#037166]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-gray-100 px-4 py-3 text-xs sm:text-sm leading-relaxed text-gray-600">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Crawlable Internal Linking Hub */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#037166]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700">
                Popular Doorstep Repair Services
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {CORE_APPLIANCE_LINKS.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-[#037166] hover:text-[#037166] transition-colors"
                >
                  {item.name}
                </Link>
              ))}
              <Link
                href="/appliances/categories"
                className="rounded-lg border border-[#037166]/30 bg-[#037166]/5 px-3 py-1.5 text-xs font-semibold text-[#037166] hover:bg-[#037166]/10 transition-colors"
              >
                View All Categories
              </Link>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#037166]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700">
                Service Centers Across 26 Cities
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_SERVICE_CITIES.map((city) => (
                <Link
                  key={city.slug}
                  href={`/appliances-repair-service-center-${city.slug}`}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-[#037166] hover:text-[#037166] transition-colors"
                >
                  {city.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
