import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata = {
    title: 'Best Unisex Salons, Hair & Beauty Studios | Doorstep Hub',
    description: 'Discover verified unisex, women’s, and men’s salons near you. Compare haircuts, hair colour, facials, beard grooming, and bridal packages with ₹0 platform fee.',
    keywords: [
        'unisex salon',
        'womens salon',
        'mens salon',
        'haircut near me',
        'bridal makeup studio',
        'beard grooming',
        'beauty salon booking',
        'Doorstep Hub salons',
    ],
    alternates: {
        canonical: 'https://doorstephub.com/spa-salon',
    },
    openGraph: {
        title: 'Best Unisex Salons, Hair & Beauty Studios | Doorstep Hub',
        description: 'Book verified unisex, women’s, and men’s salon appointments and pay directly at the salon.',
        url: 'https://doorstephub.com/spa-salon',
        type: 'website',
    },
};

export default function SpaSalonLayout({ children }) {
    const spaSalonTheme = {
        bgScrolled: 'bg-white/80',
        bgMobile: 'bg-white/95',
        textMain: 'text-[#C06C84]',
        textHover: 'text-[#C06C84]',
        border: 'border-[#C06C84]/10',
        accent: 'bg-[#C06C84]',
        accentGradientFrom: 'from-[#C06C84]',
        accentGradientTo: 'to-[#6C5CE7]',
        buttonBg: 'bg-[#F6F7FB]',
        isLight: true
    };

    const footerTheme = {
        bg: 'from-[#1a0515] to-[#0f020e]',
        borderTop: 'border-[#C06C84]/20',
        accentGlow: '#C06C84',
        accentColor: '#C06C84',
        accentHover: '#d4839a',
        accentGradientFrom: 'from-[#C06C84]',
        accentGradientTo: 'to-[#6C5CE7]',
        headingGradient: 'from-[#C06C84] via-white to-[#C06C84]',
        textMain: 'text-white',
        textMuted: 'text-white/60',
        textSubtle: 'text-white/40',
        textLink: 'text-white/70',
        textLinkHover: 'hover:text-[#d4839a]',
        groupNameColor: 'text-white',
        dividerColor: 'text-white/20',
        socialBg: 'bg-white/5',
        socialBorder: 'border-white/10',
        tooltipBg: 'bg-[#1a0515] border-[#C06C84]/50',
        tooltipText: 'text-white',
        iconBg: 'bg-white/5',
        iconHoverBg: 'group-hover:bg-[#C06C84]/20',
        isLight: false,
    };

    return (
        <div className="min-h-screen bg-white spa-salon-section">
            {children}
        </div>
    );
}
