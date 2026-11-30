import Link from 'next/link';

/**
 * Reusable Server-Rendered Service Overview & Process Section.
 * Ensures programmatic city, brand, category, and nearby routes emit rich,
 * crawlable HTML on initial SSR response (preventing Soft 404s on client-hydrated pages).
 */
export function SsrServiceOverview({
  title,
  cityName = 'Your City',
  serviceType = 'Appliance Repair',
  brandName = '',
  headingTag = 'h1',
}) {
  const displaySubject = brandName ? `${brandName} ${serviceType}` : serviceType;
  const HeadingTag = headingTag === 'h2' ? 'h2' : 'h1';

  return (
    <section
      aria-label={`${displaySubject} Overview`}
      className="bg-slate-50 border-t border-slate-200/80 py-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[1280px] mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          <HeadingTag className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2">
            {title || `${displaySubject} in ${cityName}`}
          </HeadingTag>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
            Book verified doorstep {displaySubject.toLowerCase()} technicians in {cityName} through Doorstep Hub.
            Every visit begins with a structured on-site inspection, a clear upfront repair estimate before any
            work starts, and genuine replacement spares where required.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 text-xs sm:text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-1">1. Doorstep Inspection &amp; Diagnosis</h3>
              <p className="text-slate-600 leading-relaxed">
                A technician inspects power supply, sensors, cooling/heating components, and mechanical parts at your home before quoting the repair.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-1">2. Upfront Transparent Estimate</h3>
              <p className="text-slate-600 leading-relaxed">
                Inspection and service charges are shared upfront. Spare parts and additional labour are approved by you before proceeding.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-1">3. Post-Repair Testing &amp; Support</h3>
              <p className="text-slate-600 leading-relaxed">
                Every completed job undergoes operational testing and is backed by Doorstep Hub customer support and service warranty terms.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-slate-100 text-xs font-bold">
            <Link href="/appliances" className="px-3.5 py-2 rounded-xl bg-[#037166]/10 text-[#037166] hover:bg-[#037166]/15 transition-colors">
              Explore Appliance Services
            </Link>
            <Link href="/nearby-service-centers" className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">
              Browse Nearby Service Centers
            </Link>
            <Link href="/help-center/appliance-repair" className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">
              Troubleshooting &amp; Care Guides
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
