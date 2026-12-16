import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Building2, ShieldCheck, MapPin } from 'lucide-react';

export const dynamic = 'force-dynamic';

import { PRO_API_BASE } from '@/lib/proApiBase';

const API_URL = `${PRO_API_BASE}/public/elder-care/category`;

async function fetchCategory(slug) {
  try {
    const res = await fetch(`${API_URL}/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { categorySlug } = await params;
  const data = await fetchCategory(categorySlug);
  if (!data?.category) {
    return { title: 'Elder Care Category | Doorstep Hub', robots: { index: false, follow: false } };
  }
  const cat = data.category;
  return {
    title: `${cat.name} for Senior Citizens | Doorstep Hub`,
    description:
      cat.description ||
      `Explore verified ${cat.name.toLowerCase()} on Doorstep Hub. Compare rooms, care services, amenities and published monthly pricing with ₹0 platform fee.`,
    alternates: {
      canonical: `https://doorstephub.com/old-age-homes-elder-care/category/${cat.slug}`,
    },
    openGraph: {
      title: `${cat.name} | Doorstep Hub`,
      description: `Compare verified ${cat.name.toLowerCase()} and connect directly with ₹0 platform fee.`,
      url: `https://doorstephub.com/old-age-homes-elder-care/category/${cat.slug}`,
      type: 'website',
    },
  };
}

export default async function ElderCareCategoryPage({ params }) {
  const { categorySlug } = await params;
  const data = await fetchCategory(categorySlug);
  if (!data?.category) notFound();

  const { category, subcategories = [], allCategories = [], facilities = [] } = data;
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
      { '@type': 'ListItem', position: 2, name: 'Old Age Homes & Elder Care', item: 'https://doorstephub.com/old-age-homes-elder-care' },
      { '@type': 'ListItem', position: 3, name: category.name, item: `https://doorstephub.com/old-age-homes-elder-care/category/${category.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <main className="min-h-screen w-full max-w-full bg-[#FFFCF7] text-[#142D2A] pt-20 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2">
          <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-[#526663] flex items-center gap-1.5 flex-wrap">
            <Link href="/" className="hover:text-[#00695C] font-medium">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/old-age-homes-elder-care" className="hover:text-[#00695C] font-medium">Old Age Homes &amp; Elder Care</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#142D2A] font-semibold">{category.name}</span>
          </nav>
        </div>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          <div className="rounded-3xl bg-gradient-to-br from-[#E9F7F3] to-[#FFFCF7] border border-[#DCE9E6] p-6 sm:p-9 space-y-3">
            <h1 className="text-2xl sm:text-4xl font-bold text-[#142D2A]">{category.name}</h1>
            <p className="text-sm sm:text-base text-[#526663] max-w-3xl">
              {category.description || `Discover verified ${category.name.toLowerCase()} with transparent published pricing, 0% booking commission and direct facility enquiries.`}
            </p>
            {subcategories.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {subcategories.map((sc) => (
                  <span key={sc._id} className="px-3 py-1 rounded-full bg-white border border-[#DCE9E6] text-xs font-semibold text-[#00695C]">
                    {sc.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {facilities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {facilities.map((fac) => (
                <Link key={fac.publicBusinessId} href={`/b/${fac.publicSlug}`} className="rounded-2xl bg-white border border-[#DCE9E6] p-5 hover:border-[#00695C] transition space-y-2">
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-[#00695C]">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified
                  </div>
                  <h2 className="text-lg font-bold text-[#142D2A]">{fac.businessName}</h2>
                  <p className="text-xs text-[#526663] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#00695C]" /> {[fac.area, fac.cityName].filter(Boolean).join(', ')}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#DCE9E6] p-8 text-center space-y-3">
              <Building2 className="w-10 h-10 text-[#00695C] mx-auto" />
              <h2 className="text-lg font-bold text-[#142D2A]">Verified {category.name} Onboarding</h2>
              <p className="text-xs sm:text-sm text-[#526663] max-w-xl mx-auto">
                Only verified and approved facilities are displayed publicly. Share your requirements or list your facility with zero commission.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link href="/old-age-homes-elder-care" className="px-4 py-2.5 rounded-xl bg-[#00695C] text-white text-xs font-bold">
                  Request Assistance
                </Link>
                <Link href="/old-age-homes-elder-care/list-your-facility" className="px-4 py-2.5 rounded-xl border border-[#DCE9E6] text-xs font-bold">
                  List Your Facility
                </Link>
              </div>
            </div>
          )}

          {/* Related Categories */}
          <div className="pt-4">
            <h2 className="text-lg font-bold text-[#142D2A] mb-3">Explore Other Elder Care Categories</h2>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((c) => (
                <Link
                  key={c._id}
                  href={`/old-age-homes-elder-care/category/${c.slug}`}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                    c.slug === category.slug ? 'bg-[#00695C] text-white border-[#00695C]' : 'bg-white border-[#DCE9E6] text-[#142D2A] hover:border-[#00695C]'
                  }`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
