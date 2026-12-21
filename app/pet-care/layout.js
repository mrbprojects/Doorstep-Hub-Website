import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata = {
  title: 'Pet Care, Dog Grooming & Boarding Near You | Doorstep Hub',
  description:
    'Book verified pet grooming, medicated spa, daycare, and AC kennel boarding with ₹0 platform fee and direct partner billing.',
  alternates: {
    canonical: 'https://doorstephub.com/pet-care',
  },
  openGraph: {
    title: 'Pet Care, Dog Grooming & Boarding | Doorstep Hub',
    description: 'Verified pet grooming and boarding centres with 0% commission and ₹0 customer platform fee.',
    url: 'https://doorstephub.com/pet-care',
    type: 'website',
  },
};

export default function PetCareLayout({ children }) {
  const petCareTheme = {
    bgScrolled: 'bg-white/90',
    bgMobile: 'bg-white/95',
    textMain: 'text-[#00796B]',
    textHover: 'text-[#00796B]',
    border: 'border-[#00796B]/15',
    accent: 'bg-[#00796B]',
    accentGradientFrom: 'from-[#00796B]',
    accentGradientTo: 'to-[#008577]',
    buttonBg: 'bg-[#E6F5F1]',
    isLight: true,
  };

  const footerTheme = {
    bg: 'from-[#041f1c] to-[#021210]',
    borderTop: 'border-[#008577]/20',
    accentGlow: '#008577',
    accentColor: '#008577',
    accentHover: '#10b981',
    accentGradientFrom: 'from-[#00796B]',
    accentGradientTo: 'to-[#008577]',
    headingGradient: 'from-[#34d399] via-white to-[#008577]',
    textMain: 'text-white',
    textMuted: 'text-white/60',
    textSubtle: 'text-white/40',
    textLink: 'text-white/70',
    textLinkHover: 'hover:text-[#34d399]',
    groupNameColor: 'text-white',
    dividerColor: 'text-white/20',
    socialBg: 'bg-white/5',
    socialBorder: 'border-white/10',
    tooltipBg: 'bg-[#041f1c] border-[#008577]/50',
    tooltipText: 'text-white',
    iconBg: 'bg-white/5',
    iconHoverBg: 'group-hover:bg-[#008577]/20',
    isLight: false,
  };

  return (
    <div className="min-h-screen bg-white pet-care-section">
      <Header theme={petCareTheme} />
      {children}
      <Footer theme={footerTheme} />
    </div>
  );
}
