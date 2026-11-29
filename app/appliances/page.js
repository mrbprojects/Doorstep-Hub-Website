'use client';

import dynamic from 'next/dynamic';

function AppliancesPageSkeleton() {
    return (
        <div className="min-h-screen bg-white animate-pulse">
            {/* Header Bar Placeholder */}
            <div className="h-16 sm:h-20 border-b border-gray-100 bg-white px-4 sm:px-8 flex items-center justify-between max-w-7xl mx-auto">
                <div className="flex items-center gap-4">
                    <div className="h-9 w-24 rounded-lg bg-gray-200" />
                    <div className="h-9 w-36 rounded-full bg-gray-100 hidden sm:block" />
                </div>
                <div className="flex items-center gap-3">
                    <div className="h-9 w-28 rounded-full bg-gray-100 hidden sm:block" />
                    <div className="h-9 w-32 rounded-full bg-emerald-100" />
                </div>
            </div>

            {/* Hero Skeleton */}
            <div className="bg-gradient-to-br from-[#F0FAF8] via-white to-[#EDF8F6] border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-7 space-y-4">
                        <div className="h-6 w-48 rounded-full bg-emerald-100" />
                        <div className="h-10 sm:h-12 w-4/5 rounded-xl bg-gray-200" />
                        <div className="h-4 w-3/4 rounded bg-gray-100" />
                        <div className="h-14 w-full max-w-xl rounded-2xl bg-white border border-gray-200" />
                    </div>
                    <div className="lg:col-span-5">
                        <div className="aspect-[16/10] w-full rounded-2xl bg-gray-200/80" />
                    </div>
                </div>
            </div>

            {/* Category Cards Skeleton */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="h-7 w-64 rounded-lg bg-gray-200 mb-6" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="h-40 sm:h-52 rounded-2xl bg-gray-100 border border-gray-200/60" />
                    ))}
                </div>
            </div>
        </div>
    );
}

const ApplianceHomePage = dynamic(
    () => import('@/components/appliances/ApplianceHomePage').then((m) => m.ApplianceHomePage),
    {
        ssr: false,
        loading: () => <AppliancesPageSkeleton />,
    }
);

export default function AppliancesMainPage() {
    return <ApplianceHomePage />;
}
