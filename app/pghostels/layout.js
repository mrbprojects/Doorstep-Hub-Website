import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { NetworkStatus } from '@/components/ui/NetworkStatus';
import { SessionManager } from '@/components/auth/SessionManager';

export const metadata = {
    title: 'Verified PG, Hostels & Co-Living Spaces | Doorstep Hub',
    description: 'Find verified men’s PGs, women’s hostels, student hostels, and co-living spaces with transparent monthly rent, deposits, meals, and Wi-Fi. Zero brokerage.',
    keywords: [
        'pg hostels',
        'co-living spaces',
        'womens hostel',
        'mens pg',
        'student hostels',
        'working professional pg',
        'dormitory rooms',
        'Doorstep Hub pg',
    ],
    alternates: {
        canonical: 'https://doorstephub.com/pghostels',
    },
    openGraph: {
        title: 'Verified PG, Hostels & Co-Living Spaces | Doorstep Hub',
        description: 'Compare room types, monthly rent, deposits, and amenities across verified PGs and hostels.',
        url: 'https://doorstephub.com/pghostels',
        type: 'website',
    },
};

export default function PGHostelsLayout({ children }) {
    const pgTheme = {
        bgScrolled: 'bg-[#E2E6E6]/95',
        bgMobile: 'bg-[#E2E6E6]',
        textMain: 'text-gray-700',
        textHover: 'text-[#037166]',
        border: 'border-gray-200',
        accent: 'bg-[#037166]',
        accentGradientFrom: 'from-[#037166]',
        accentGradientTo: 'to-[#025951]',
        buttonBg: 'bg-gray-50',
        isLight: true
    };

    const footerTheme = {
        bg: 'from-[#0a0f0e] to-[#050a09]',
        borderTop: 'border-[#037166]/20',
        accentGlow: '#037166',
        accentColor: '#037166',
        accentHover: '#04a99d',
        accentGradientFrom: 'from-[#037166]',
        accentGradientTo: 'to-[#025951]',
        headingGradient: 'from-[#037166] via-white to-[#037166]',
        textMain: 'text-white',
        textMuted: 'text-white/60',
        textSubtle: 'text-white/40',
        textLink: 'text-white/70',
        textLinkHover: 'hover:text-[#04a99d]',
        groupNameColor: 'text-white',
        dividerColor: 'text-white/20',
        socialBg: 'bg-white/5',
        socialBorder: 'border-white/10',
        tooltipBg: 'bg-[#0a0f0e] border-[#037166]/50',
        tooltipText: 'text-white',
        iconBg: 'bg-white/5',
        iconHoverBg: 'group-hover:bg-[#037166]/20',
        isLight: false,
    };

    return (
        <div className="bg-white min-h-screen">
            <NetworkStatus />
            <SessionManager />
            <main>{children}</main>
        </div>
    );
}
