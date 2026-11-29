'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Tv,
  Scissors,
  PawPrint,
  Building2,
  Landmark,
  ShoppingCart,
  ArrowRight,
  Plus,
  Minus,
  MessageCircle,
  Phone,
  Mail,
  Headphones,
  ShieldCheck,
  FileText,
  Truck,
  Award,
  HelpCircle,
  Wrench,
  X
} from 'lucide-react';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useGlobalSettings } from '@/context/GlobalSettingsContext';
import { ImageWithFallback } from '@/components/figma/ImageWithFallback';
import { NewsletterWidget } from '@/components/shared/NewsletterWidget';
import { normalizeArticle } from '@/components/help-center/helpCenterData';

// Baseline category specifications matching design requirements
const BASELINE_HELP_CATEGORIES = [
  {
    id: 'appliance-repair',
    title: 'Appliance Repair',
    description: 'Guides for TV, AC, Fridge, Washing Machine, Microwave and other appliances.',
    baselineCount: 24,
    icon: Tv,
    iconBg: 'bg-[#fee2e2] text-[#e11d48]',
    route: '/help-center/appliance-repair',
    keywords: ['appliance', 'ac', 'tv', 'fridge', 'refrigerator', 'washing', 'microwave', 'repair'],
  },
  {
    id: 'salon-beauty-services',
    title: 'Salon & Beauty Services',
    description: 'Booking, services, pricing and technician details.',
    baselineCount: 12,
    icon: Scissors,
    iconBg: 'bg-[#fce7f3] text-[#db2777]',
    route: '/help-center/salon-beauty-services',
    keywords: ['salon', 'beauty', 'spa', 'facial', 'waxing', 'hair'],
  },
  {
    id: 'pet-care-services',
    title: 'Pet Care Services',
    description: 'Grooming, vaccination, booking process and care tips.',
    baselineCount: 10,
    icon: PawPrint,
    iconBg: 'bg-[#ffedd5] text-[#d97706]',
    route: '/help-center/pet-care-services',
    keywords: ['pet', 'dog', 'cat', 'grooming', 'vet'],
  },
  {
    id: 'pg-hostel',
    title: 'PG & Hostel',
    description: 'Booking, property details, facilities and policies.',
    baselineCount: 8,
    icon: Building2,
    iconBg: 'bg-[#e0f2fe] text-[#0284c7]',
    route: '/help-center/pg-hostel',
    keywords: ['pg', 'hostel', 'coliving', 'rent', 'room'],
  },
  {
    id: 'pooja-religious-services',
    title: 'Pooja & Religious Services',
    description: 'Pandit booking, rituals, packages and guidelines.',
    baselineCount: 11,
    icon: Landmark,
    iconBg: 'bg-[#fef3c7] text-[#b45309]',
    route: '/help-center/pooja-religious-services',
    keywords: ['pooja', 'puja', 'religious', 'pandit', 'havan', 'homa', 'ritual'],
  },
  {
    id: 'buy-sell-old-things',
    title: 'Buy & Sell Old Things',
    description: 'Posting ads, buying, selling and safety tips.',
    baselineCount: 9,
    icon: ShoppingCart,
    iconBg: 'bg-[#ccfbf1] text-[#0f766e]',
    route: '/help-center/buy-sell-old-things',
    keywords: ['buy', 'sell', 'used', 'second-hand', 'old', 'scrap', 'resell'],
  },
];

// Featured articles matching visual reference
const INITIAL_FEATURED_GUIDES = [
  {
    id: 'g1',
    title: 'Why is My AC Not Cooling? Causes & Solutions',
    category: 'AC REPAIR',
    image: '/help-center/guide-ac.jpg',
    fallbackImage: '/help-center/guide-ac.jpg',
    excerpt: 'Common reasons for poor cooling and how to fix them.',
    slug: 'why-is-my-ac-not-cooling-causes-and-solutions',
    categorySlug: 'appliance-repair',
  },
  {
    id: 'g2',
    title: 'How to Maintain Your Refrigerator for Longer Life',
    category: 'REFRIGERATOR',
    image: '/help-center/guide-fridge.jpg',
    fallbackImage: '/help-center/guide-fridge.jpg',
    excerpt: 'Simple tips to keep your fridge working efficiently.',
    slug: 'how-to-maintain-your-refrigerator-for-longer-life',
    categorySlug: 'appliance-repair',
  },
  {
    id: 'g3',
    title: "Washing Machine Not Spinning? Here's What to Do",
    category: 'WASHING MACHINE',
    image: '/help-center/guide-washer.jpg',
    fallbackImage: '/help-center/guide-washer.jpg',
    excerpt: 'Step-by-step troubleshooting guide.',
    slug: 'washing-machine-not-spinning-troubleshooting-guide',
    categorySlug: 'appliance-repair',
  },
  {
    id: 'g4',
    title: 'LED TV Black Screen – Possible Causes and Fixes',
    category: 'TV & LAPTOP',
    image: '/help-center/guide-laptop.jpg',
    fallbackImage: '/help-center/guide-laptop.jpg',
    excerpt: 'How to identify and fix common screen issues.',
    slug: 'led-tv-black-screen-possible-causes-and-fixes',
    categorySlug: 'appliance-repair',
  },
];

// Core FAQs
const FAQS = [
  {
    question: 'How can I book a service?',
    answer:
      'You can book a service directly through the Doorstep Hub website or mobile app. Simply select your appliance or home service, choose your preferred date and time slot, enter your address, and confirm. A verified technician will arrive at your doorstep on time.',
  },
  {
    question: 'Can I reschedule or cancel my booking?',
    answer:
      'Yes, you can easily reschedule or cancel your appointment free of charge before the technician arrives at your home. Simply go to your Account Dashboard or call our support line at +91 88866 88666.',
  },
  {
    question: 'Do you provide warranty on repairs?',
    answer:
      'Yes! Most appliance repair services completed by Doorstep Hub verified experts include up to 30 to 90 days service and spare parts warranty depending on the service category.',
  },
  {
    question: 'How are service charges calculated?',
    answer:
      'We follow 100% transparent pricing. Our charges consist of a standard diagnostic inspection fee, plus standardized part/labor rates if you choose to proceed with the repair. No hidden fees or surprise charges.',
  },
  {
    question: 'Are your technicians verified?',
    answer:
      'Yes, 100% of our technicians undergo rigorous identity verification, criminal background checks, and practical skills evaluations to ensure safe, professional service at your home.',
  },
  {
    question: 'In which cities are your services available?',
    answer:
      'Doorstep Hub operates across major metropolitan areas and tier-1/tier-2 cities across India, including Bangalore, Hyderabad, Mumbai, Delhi-NCR, Chennai, Pune, Vizag, and Vijayawada.',
  },
];

const POPULAR_SEARCHES = [
  'Appliance Repair',
  'AMC Plans',
  'Booking Guide',
  'Pricing & Warranty',
  'Technician',
  'Payments',
];

export default function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [featuredArticles] = useState(INITIAL_FEATURED_GUIDES);
  const [apiArticles, setApiArticles] = useState([]);
  const [categories, setCategories] = useState(BASELINE_HELP_CATEGORIES);
  const [loadingArticles, setLoadingArticles] = useState(false);

  const { policy: contextPolicy } = useGlobalSettings() || {};
  const supportPhone = contextPolicy?.phone || '+91 88866 88666';
  const supportEmail = contextPolicy?.email || 'support@doorstephub.com';
  const whatsappClean = String(contextPolicy?.whatsapp || '918886688666').replace(/[^0-9]/g, '');

  // Fetch real articles and calculate dynamic category counts
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoadingArticles(true);
        const res = await fetch('/api/help-center/articles', {
          signal: AbortSignal.timeout(8000),
        });
        const data = await res.json();

        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          // Normalize all articles with auto-detected business vertical
          const normalizedList = data.data.map(item => normalizeArticle(item)).filter(Boolean);
          setApiArticles(normalizedList);

          // Calculate dynamic category counts
          const dynamicCategories = BASELINE_HELP_CATEGORIES.map(cat => {
            const matches = normalizedList.filter(art => art.categorySlug === cat.id);
            // Show real count if greater than baseline, otherwise preserve baseline
            const count = Math.max(cat.baselineCount, matches.length);
            return {
              ...cat,
              articleCount: count,
            };
          });
          setCategories(dynamicCategories);
        }
      } catch (err) {
        console.error('Error fetching dynamic help articles:', err);
      } finally {
        setLoadingArticles(false);
      }
    };

    fetchArticles();
  }, []);

  // Filter FAQs based on search query
  const filteredFaqs = useMemo(() => {
    if (!searchQuery.trim()) return FAQS;
    const q = searchQuery.toLowerCase().trim();
    return FAQS.filter(
      (faq) => faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Filter Guides based on search query
  const searchedArticles = useMemo(() => {
    if (!searchQuery.trim()) return featuredArticles;
    const q = searchQuery.toLowerCase().trim();
    const allCandidates = [...featuredArticles, ...apiArticles];
    const seen = new Set();
    const unique = [];
    for (const art of allCandidates) {
      const key = art.slug || art.title;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(art);
      }
    }
    return unique.filter(
      (art) =>
        art.title.toLowerCase().includes(q) ||
        (art.excerpt && art.excerpt.toLowerCase().includes(q)) ||
        (art.category && art.category.toLowerCase().includes(q))
    );
  }, [searchQuery, featuredArticles, apiArticles]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const section = document.getElementById('articles-section') || document.getElementById('faqs-section');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePillClick = (term) => {
    setSearchQuery(term);
    const section = document.getElementById('articles-section') || document.getElementById('faqs-section');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans flex flex-col antialiased">
      <Header />

      {/* ─────────────────────────────────────────────────────────────
          1. HERO SECTION (Corporate & Mobile-Responsive)
          ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#EEF8F6] via-[#F8FCFB] to-white pt-26 pb-6 sm:pt-30 lg:pt-32 sm:pb-8 border-b border-slate-200/70">
        <div className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-[#037166]/8 blur-[120px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">

            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 text-left space-y-3.5 sm:space-y-4"
            >
              {/* Eyebrow Tag */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#037166]/10 border border-[#037166]/20 text-[#037166] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                <Wrench className="w-3.5 h-3.5 text-[#037166]" />
                <span>DOORSTEP HUB HELP CENTER</span>
              </div>

              {/* H1 Heading */}
              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-900 leading-[1.15] tracking-tight">
                How can we <span className="text-[#037166]">help you</span> today?
              </h1>

              {/* Subtitle */}
              <p className="text-slate-600 text-xs sm:text-sm lg:text-base max-w-xl leading-relaxed font-normal">
                Find expert troubleshooting guides, transparent pricing policies, AMC coverage details, and step-by-step booking support across all Doorstep Hub services.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="relative flex items-center bg-white rounded-full shadow-[0_8px_28px_rgba(3,113,102,0.08)] border border-slate-200 p-1 sm:p-1.5 max-w-xl focus-within:border-[#037166] focus-within:ring-2 focus-within:ring-[#037166]/15 transition-all"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 ml-3 sm:ml-4 mr-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, guides, and FAQs..."
                  className="w-full min-w-0 bg-transparent text-slate-800 placeholder-slate-400 text-xs sm:text-sm outline-none pr-2"
                  aria-label="Search articles, guides and FAQs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="p-1 text-slate-400 hover:text-slate-600 mr-1 rounded-full shrink-0"
                    aria-label="Clear search query"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="bg-[#037166] hover:bg-[#025a51] text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xs transition-colors shrink-0"
                >
                  Search
                </button>
              </form>

              {/* Popular Searches */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5">
                <span className="text-[11px] sm:text-xs font-semibold text-slate-700 mr-0.5">Popular:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handlePillClick(term)}
                    className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-[11px] sm:text-xs font-medium hover:border-[#037166] hover:text-[#037166] shadow-2xs transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Right Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="mx-auto w-full max-w-[460px] space-y-2.5">
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200/80 bg-slate-100">
                  <Image
                    src="/help-center/hero-technician.jpg"
                    alt="Doorstep Hub Verified Professional Technician"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 460px"
                    className="object-cover object-top"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent" />

                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 rounded-lg bg-white/95 backdrop-blur-md px-3 py-1.5 shadow-sm border border-white/60">
                      <div className="w-6 h-6 rounded-md bg-[#037166] flex items-center justify-center text-white shrink-0">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </div>
                      <div className="leading-tight">
                        <div className="text-[11px] font-bold text-slate-900">Trusted Home Services</div>
                        <div className="text-[10px] text-slate-500 font-medium">Professional • Safe • Reliable</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Clean 2x2 Corporate Trust Strip (never overlaps image) */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200/80 px-3 py-2 text-[11px] sm:text-xs font-semibold text-slate-700 shadow-2xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#037166] shrink-0" />
                    <span className="truncate">Verified Technicians</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200/80 px-3 py-2 text-[11px] sm:text-xs font-semibold text-slate-700 shadow-2xs">
                    <FileText className="w-3.5 h-3.5 text-[#037166] shrink-0" />
                    <span className="truncate">Transparent Pricing</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200/80 px-3 py-2 text-[11px] sm:text-xs font-semibold text-slate-700 shadow-2xs">
                    <Truck className="w-3.5 h-3.5 text-[#037166] shrink-0" />
                    <span className="truncate">Doorstep Service</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200/80 px-3 py-2 text-[11px] sm:text-xs font-semibold text-slate-700 shadow-2xs">
                    <Award className="w-3.5 h-3.5 text-[#037166] shrink-0" />
                    <span className="truncate">Service Warranty</span>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. BROWSE HELP TOPICS
          ───────────────────────────────────────────────────────────── */}
      <section className="py-7 sm:py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-5 sm:mb-7">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#008C80] mb-1">
              BROWSE HELP TOPICS
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-1.5 tracking-tight">
              Find the help you need
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm">
              Explore help topics by choosing a category below
            </p>
          </div>

          {/* 6 Category Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
            {categories.map((cat, index) => {
              const IconComp = cat.icon;
              const count = cat.articleCount || cat.baselineCount;

              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05, duration: 0.4 }}
                  className="h-full"
                >
                  <Link
                    href={cat.route}
                    className="h-full bg-white rounded-xl sm:rounded-2xl border border-gray-200/90 p-3.5 sm:p-4 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 hover:border-[#008C80]/50 transition-all duration-300 group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#008C80]"
                  >
                    <div>
                      {/* Round Icon */}
                      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full ${cat.iconBg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                        <IconComp className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                      </div>

                      {/* Title */}
                      <h3 className="font-extrabold text-gray-900 text-xs sm:text-sm mb-1.5 group-hover:text-[#008C80] transition-colors leading-snug">
                        {cat.title}
                      </h3>

                      {/* Description */}
                      <p className="text-[11px] sm:text-xs text-gray-500 leading-relaxed line-clamp-2 sm:line-clamp-3 mb-3">
                        {cat.description}
                      </p>
                    </div>

                    {/* Bottom Count & Arrow */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-gray-100 text-[11px] sm:text-xs font-semibold text-gray-600 group-hover:text-[#008C80] transition-colors">
                      <span>{count} articles</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. POPULAR GUIDES & FEATURED ARTICLES (VISUAL REFERENCE)
          ───────────────────────────────────────────────────────────── */}
      <section id="articles-section" className="py-7 sm:py-10 bg-[#f9fbfb] border-t border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-5 sm:mb-6 gap-2.5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#008C80] mb-1">
                POPULAR GUIDES & ARTICLES
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-1 tracking-tight">
                Step-by-step guides for you
              </h2>
              <p className="text-gray-500 text-sm">
                Read our most helpful articles and tutorials
              </p>
            </div>
            <Link
              href="/help-center/appliance-repair"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#008C80] hover:underline shrink-0"
            >
              <span>View All Articles</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 4 Article Cards Grid Matching Reference */}
          {loadingArticles ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-[20px] border border-gray-100 p-4 shadow-sm animate-pulse flex flex-col justify-between h-[360px]">
                  <div>
                    <div className="aspect-[16/10] w-full rounded-xl bg-slate-100 mb-4" />
                    <div className="h-4 w-28 bg-teal-100/60 rounded-full mb-3" />
                    <div className="h-5 w-4/5 bg-slate-100 rounded mb-2" />
                    <div className="h-4 w-full bg-slate-50 rounded mb-1" />
                    <div className="h-4 w-2/3 bg-slate-50 rounded" />
                  </div>
                  <div className="pt-3 border-t border-gray-50 flex items-center justify-between">
                    <div className="h-4 w-20 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : searchedArticles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center max-w-lg mx-auto">
              <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h4 className="text-lg font-bold text-gray-800 mb-1">No articles found for &ldquo;{searchQuery}&rdquo;</h4>
              <p className="text-xs text-gray-500 mb-4">Try another search term or browse our categories above.</p>
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-5 py-2 rounded-full bg-[#008C80] text-white text-xs font-bold hover:bg-[#006D65] transition-all"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {searchedArticles.slice(0, 4).map((guide, idx) => {
                const articleUrl = guide.slug
                  ? `/help-center/${guide.categorySlug || 'appliance-repair'}/${guide.slug}`
                  : '/help-center';

                return (
                  <motion.div
                    key={guide.id || idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.08, duration: 0.4 }}
                    className="h-full"
                  >
                    <Link
                      href={articleUrl}
                      className="bg-white rounded-[20px] overflow-hidden border border-[#E4E7EC] hover:border-[#008C80]/50 p-4 flex flex-col justify-between h-full shadow-[0_4px_20px_-2px_rgba(16,24,40,0.05)] hover:shadow-[0_12px_28px_-4px_rgba(0,140,128,0.12)] hover:-translate-y-1 transition-all duration-300 group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#008C80]"
                    >
                      <div>
                        {/* Rounded Article Image */}
                        <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 mb-3.5">
                          <ImageWithFallback
                            src={guide.image}
                            alt={guide.title}
                            fallbackSrc={guide.fallbackImage || '/help-center/guide-ac.jpg'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>

                        {/* Category Badge */}
                        <div className="mb-2">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E9F8F6] text-[#008C80] text-[10px] font-extrabold uppercase tracking-wider">
                            {guide.category}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-extrabold text-[#101828] text-sm sm:text-base leading-snug mb-2 group-hover:text-[#008C80] transition-colors line-clamp-2">
                          {guide.title}
                        </h3>

                        {/* Clean Excerpt */}
                        <p className="text-[#475467] text-xs sm:text-sm leading-relaxed line-clamp-2 mb-4">
                          {guide.excerpt}
                        </p>
                      </div>

                      {/* Card Footer: Read Article Link */}
                      <div className="pt-3 border-t border-[#F2F4F7] text-xs sm:text-sm font-bold text-[#008C80] inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. FREQUENTLY ASKED QUESTIONS (Corporate Redesign)
          ───────────────────────────────────────────────────────────── */}
      <section id="faqs-section" className="py-7 sm:py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D7EAE6] bg-gradient-to-br from-[#F3FAF8] via-white to-[#ECF7F4] p-4 sm:p-6 lg:p-8 shadow-xs">
            <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#037166]/8 blur-3xl" />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">

              {/* Left Column: Corporate Heading & Support Concierge Card */}
              <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#037166]/10 border border-[#037166]/20 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#037166]">
                  <HelpCircle className="w-3.5 h-3.5 text-[#037166]" />
                  <span>FREQUENTLY ASKED QUESTIONS</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 leading-tight tracking-tight">
                  Quick Answers to Common Questions
                </h2>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-md">
                  Everything you need to know about Doorstep Hub bookings, verified technicians, upfront pricing, and service warranty coverage.
                </p>

                {/* Corporate SLA & Help Desk Card */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#037166]/10 text-[#037166]">
                      <Headphones className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">Doorstep Hub Support Desk</div>
                      <div className="text-xs text-slate-500">Still have questions? Our team responds in minutes.</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-y border-slate-100 py-3 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#037166] shrink-0" />
                      <span>30–90 Days Warranty</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <Award className="h-3.5 w-3.5 text-[#037166] shrink-0" />
                      <span>Verified Experts</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href="/faqs"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#037166] hover:bg-[#025a51] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors shadow-2xs"
                    >
                      <span>View All FAQs</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/contact-us"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition-colors"
                    >
                      <span>Contact Support</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right Column: Numbered Corporate FAQ Accordion */}
              <div className="lg:col-span-7 space-y-2.5 sm:space-y-3">
                {filteredFaqs.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  const numLabel = String(index + 1).padStart(2, '0');
                  return (
                    <motion.div
                      key={index}
                      initial={false}
                      className={`rounded-xl border bg-white overflow-hidden transition-all duration-200 ${
                        isOpen
                          ? 'border-[#037166]/45 shadow-sm ring-1 ring-[#037166]/10'
                          : 'border-slate-200/90 shadow-2xs hover:border-[#037166]/35'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                        className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-3 sm:gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#037166]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`inline-flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-bold transition-colors ${
                              isOpen ? 'bg-[#037166]/10 text-[#037166]' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {numLabel}
                          </span>
                          <span className="font-bold text-xs sm:text-[15px] text-slate-900 leading-snug">
                            {faq.question}
                          </span>
                        </div>
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isOpen ? 'bg-[#037166] text-white' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-4 sm:px-5 sm:pb-5 pl-13 sm:pl-15 pt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                              {faq.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          5. BOTTOM SUPPORT & CONTACT CARDS
          ───────────────────────────────────────────────────────────── */}
      <section className="py-7 sm:py-10 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            
            {/* Card 1: Chat with Support */}
            <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-200/80 p-4 sm:p-5 flex flex-col justify-between hover:shadow-xl hover:border-[#008C80]/40 transition-all group">
              <div>
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#008C80] flex items-center justify-center text-white mb-3 shadow-sm group-hover:scale-105 transition-transform">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-gray-900 text-sm sm:text-base mb-1">Chat with Support</h3>
                <p className="text-[11px] sm:text-xs text-gray-500 mb-3 leading-relaxed">
                  Get quick help from our support team.
                </p>
              </div>
              <a
                href={`https://wa.me/${whatsappClean}?text=Hi%20Doorstep%20Hub%20Support`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#008C80] inline-flex items-center gap-1.5 hover:underline"
              >
                <span>Start Chat</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Card 2: Call Us */}
            <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-200/80 p-4 sm:p-5 flex flex-col justify-between hover:shadow-xl hover:border-[#008C80]/40 transition-all group">
              <div>
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#008C80] flex items-center justify-center text-white mb-3 shadow-sm group-hover:scale-105 transition-transform">
                  <Phone className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-gray-900 text-sm sm:text-base mb-1">Call Us</h3>
                <a
                  href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                  className="text-xs sm:text-sm font-black text-[#008C80] block mb-1 hover:underline break-all"
                >
                  {supportPhone}
                </a>
                <p className="text-[11px] sm:text-xs text-gray-500">Mon - Sat, 9 AM - 7 PM</p>
              </div>
            </div>

            {/* Card 3: Email Support */}
            <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-200/80 p-4 sm:p-5 flex flex-col justify-between hover:shadow-xl hover:border-[#008C80]/40 transition-all group">
              <div>
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#008C80] flex items-center justify-center text-white mb-3 shadow-sm group-hover:scale-105 transition-transform">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-gray-900 text-sm sm:text-base mb-1">Email Support</h3>
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-xs sm:text-sm font-black text-[#008C80] block mb-1 hover:underline truncate"
                >
                  {supportEmail}
                </a>
                <p className="text-[11px] sm:text-xs text-gray-500">We&apos;ll respond within 24 hours.</p>
              </div>
            </div>

            {/* Card 4: Request a Callback */}
            <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-200/80 p-4 sm:p-5 flex flex-col justify-between hover:shadow-xl hover:border-[#008C80]/40 transition-all group">
              <div>
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#008C80] flex items-center justify-center text-white mb-3 shadow-sm group-hover:scale-105 transition-transform">
                  <Headphones className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-gray-900 text-sm sm:text-base mb-1">Request a Callback</h3>
                <p className="text-[11px] sm:text-xs text-gray-500 mb-3 leading-relaxed">
                  Prefer a call? We&apos;ll call you back at your convenience.
                </p>
              </div>
              <Link
                href="/book-appointment"
                className="text-xs font-bold text-[#008C80] inline-flex items-center gap-1.5 hover:underline"
              >
                <span>Request Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          6. NEWSLETTER / STAY UPDATED SECTION
          ───────────────────────────────────────────────────────────── */}
      <section className="py-6 sm:py-9 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <NewsletterWidget />
        </div>
      </section>

      <Footer />
    </div>
  );
}
