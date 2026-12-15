import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata = {
  title: 'Old Age Homes & Elder Care Services',
  description:
    'Explore old age homes and elder care facilities across India. Compare accommodation, care services and published prices. Enquire directly or request a facility visit.',
  alternates: {
    canonical: 'https://doorstephub.com/old-age-homes-elder-care',
  },
  openGraph: {
    title: 'Old Age Homes & Elder Care Services | Doorstep Hub',
    description:
      'Explore accommodation, nursing support, personal assistance and rehabilitation services. Compare facilities and connect directly with care providers.',
    url: 'https://doorstephub.com/old-age-homes-elder-care',
    type: 'website',
  },
};

export default function ElderCareLayout({ children }) {
  const elderCareTheme = {
    bgScrolled: 'bg-[#FFFCF7]/95',
    bgMobile: 'bg-[#FFFCF7]/95',
    textMain: 'text-[#142D2A]',
    textHover: 'text-[#00695C]',
    border: 'border-[#DCE9E6]',
    accent: 'bg-[#00695C]',
    accentGradientFrom: 'from-[#00695C]',
    accentGradientTo: 'to-[#004D40]',
    buttonBg: 'bg-white',
    isLight: true,
  };

  const footerTheme = {
    bg: 'from-[#071F1C] to-[#041210]',
    borderTop: 'border-[#00695C]/30',
    accentGlow: '#00695C',
    accentColor: '#2DD4BF',
    accentHover: '#5EEAD4',
    accentGradientFrom: 'from-[#00695C]',
    accentGradientTo: 'to-[#004D40]',
    headingGradient: 'from-[#5EEAD4] via-[#E9F7F3] to-[#5EEAD4]',
    textMain: 'text-white',
    textMuted: 'text-white/70',
    textSubtle: 'text-white/50',
    textLink: 'text-[#E9F7F3]/80',
    textLinkHover: 'hover:text-[#5EEAD4]',
    groupNameColor: 'text-[#E9F7F3]',
    dividerColor: 'text-[#00695C]/40',
    socialBg: 'bg-white/5',
    socialBorder: 'border-[#00695C]/30',
    tooltipBg: 'bg-[#071F1C] border-[#00695C]/50',
    tooltipText: 'text-white',
    iconBg: 'bg-white/5',
    iconHoverBg: 'group-hover:bg-[#00695C]/25',
    isLight: false,
  };

  return (
    <>
      <Header theme={elderCareTheme} />
      {children}
      <Footer theme={footerTheme} />
    </>
  );
}
