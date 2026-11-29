import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { motion, AnimatePresence } from 'motion/react';
import DOMPurify from 'dompurify';
import { ArrowLeft, Star, MapPin, Zap, ArrowRight, Filter, X } from 'lucide-react';
import { fetchFeaturedServices, imageLoader, getServiceFallbackImage } from '@/lib/api';
import { getImageUrl } from '@/config/env';
import { useLocation } from '@/hooks/useLocation';
import { useGlobalSettings } from '@/context/GlobalSettingsContext';
import { ApplianceHowItWorks } from '@/components/appliances/ApplianceHowItWorks';
import { ApplianceComparison } from '@/components/appliances/ApplianceComparison';
import { PaymentMethodsSection } from '@/components/appliances/PaymentMethodsSection';

const DEFAULT_APP_LINKS = {
  ios: 'https://apps.apple.com/in/app/doorstep-hub/id6475340236',
  android:
    'https://play.google.com/store/apps/details?id=com.doorstephub.customer&pcampaignid=web_share',
};

const ShimmerGrid = ({ type }) => {
  const isFeatured = type === 'featured';
  const gridClass = isFeatured
    ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5'
    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
  const count = isFeatured ? 8 : 6;

  return (
    <div className={gridClass}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-xs flex flex-col"
        >
          <div className="aspect-[16/10] w-full bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-shimmer" />
          <div className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="h-4 w-3/4 rounded bg-gray-200 animate-pulse" />
              <div className="h-4 w-10 rounded bg-gray-100 animate-pulse" />
            </div>
            <div className="h-3 w-1/2 rounded bg-gray-100 animate-pulse" />
            <div className="h-3 w-full rounded bg-gray-100 animate-pulse" />
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <div className="h-3 w-20 rounded bg-gray-100 animate-pulse" />
              <div className="h-7 w-16 rounded-lg bg-gray-200 animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export function ViewAllPage({
  type,
  onBack,
  onServiceClick,
  onStoreClick,
  onCategoryClick,
  enableRatingFilter = false,
  initialCategories = [],
  initialFeaturedServices = [],
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [featuredServices, setFeaturedServices] = useState(initialFeaturedServices);
  const [recentServices, setRecentServices] = useState([]);
  const [stores, setStores] = useState([]);
  const isAsyncType = type === 'categories' || type === 'stores' || type === 'featured' || type === 'recent';
  const [isLoading, setIsLoading] = useState(() => {
    if (type === 'categories' && initialCategories.length > 0) return false;
    if (type === 'featured' && initialFeaturedServices.length > 0) return false;
    return Boolean(isAsyncType);
  });
  const [prevType, setPrevType] = useState(type);
  if (prevType !== type) {
    setPrevType(type);
    if (!isAsyncType) setIsLoading(false);
  }
  const [selectedRating, setSelectedRating] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const { location, detectLocation } = useLocation();
  const { globalSettings } = useGlobalSettings() || {};

  const handleRatingSelect = (rating) => {
    setSelectedRating(rating === selectedRating ? null : rating);
  };

  useEffect(() => {
    if (type === 'categories') {
      const fetchCategories = async () => {
        try {
          const body = location?.lat && location?.lng
            ? { lattitude: location.lat, longitude: location.lng }
            : {};

          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/getallcategorys`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(body),
            }
          );

          if (!response.ok) throw new Error('Failed to fetch categories');
          const result = await response.json();

          if (result.success && Array.isArray(result.data) && result.data.length > 0) {
            setCategories(result.data.map(item => ({
              ...item,
              title: item.name,
              image: getImageUrl(item.image)
            })));
          }
        } catch (error) {
          console.error('Error fetching categories:', error);
        } finally {
          setIsLoading(false);
        }
      };

      fetchCategories();
    } else if (type === 'stores') {
      const fetchStores = async () => {
        try {
          setIsLoading(true);

          if (!location) {
            setIsLoading(false);
            return;
          }

          const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/nearest_service_centers`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              lattitude: location.lat,
              longitude: location.lng,
            }),
          });

          if (!response.ok) throw new Error('Failed to fetch stores');
          const result = await response.json();

          if (result.success && result.nearestServiceCenters) {
            setStores(result.nearestServiceCenters.map(item => ({
              id: item._id,
              slug: item.slug,
              name: item.name || `${item.firstName} ${item.lastName}`,
              address: item.address || item.cityName || 'Location not specified',
              rating: item.rating || 4.5,
              image: item.image ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${item.image}` : 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400',
              reviews: item.reviews || 'New'
            })));
          }
        } catch (error) {
          console.error('Error fetching stores:', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchStores();
    } else if (type === 'featured') {
      if (initialFeaturedServices.length > 0) return;
      const loadFeatured = async () => {
        try {
          setIsLoading(true);
          const data = await fetchFeaturedServices();
          setFeaturedServices(data);
        } catch (error) {
          console.error('Error fetching featured services:', error);
        } finally {
          setIsLoading(false);
        }
      };
      loadFeatured();
    } else if (type === 'recent') {
      const fetchRecentServices = async () => {
        try {
          setIsLoading(true);
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/products/latest_bookings_services`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (!response.ok) throw new Error('Failed to fetch recent services');
          const data = await response.json();
          if (data.success && data.services) {
            setRecentServices(data.services.map(service => ({
              id: service._id,
              image: service.mainImage ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${service.mainImage}` : 'https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?w=400',
              title: service.serviceName,
              description: `${service.categoryName} - ${service.subcategoryName}`,
              price: service.serviceBookingCost || 999,
              bookings: Math.floor(Math.random() * 200) + 50,
              categoryName: service.categoryName,
              subcategoryName: service.subcategoryName,
              slug: service.slug,
            })));
          }
        } catch (error) {
          console.error('Error fetching recent services:', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchRecentServices();
    }
  }, [type, location]);

  const getTitle = () => {
    switch (type) {
      case 'featured':
        return 'Featured Home Appliance Repair Services Near You';
      case 'stores':
        return 'Nearest Appliance Service Centers';
      case 'categories':
        return 'Book Trusted Appliance Repair Services at Your Doorstep';
      case 'recent':
        return 'Recently Booked Services';
      default:
        return 'Book Trusted Appliance Repair Services at Your Doorstep';
    }
  };

  const getDescription = () => {
    switch (type) {
      case 'categories':
        return 'Discover certified doorstep repair services for all major home and kitchen appliances. From ACs and refrigerators to washing machines and TVs, book expert technicians with genuine parts and warranty in minutes.';
      case 'featured':
        return 'Book top-rated doorstep repair services for AC, Refrigerator, Washing Machine, LED TV, Microwave, Geyser, RO Purifier & Laptop with verified technicians and 30–90 days warranty.';
      case 'stores':
        return 'Find authorized and certified appliance service centers near you for swift doorstep diagnostics, maintenance, and genuine replacement parts.';
      case 'recent':
        return 'Explore recently booked repair services trusted by homeowners in your city for quick turnaround and reliable doorstep repairs.';
      default:
        return 'Book expert doorstep repair and maintenance services for home appliances with certified professionals and guaranteed warranty.';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#0a0a0a] text-white"
    >
      {/* Header with Background Image & Gradient */}
      <section className="relative overflow-hidden bg-slate-950 text-white pt-22 sm:pt-24 md:pt-26 pb-7 sm:pb-9 md:pb-10 border-b border-white/10">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 scale-105 transition-transform duration-1000"
          style={{ backgroundImage: "url('/categories-hero-bg.jpg')" }}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-[#025a51]/80 backdrop-blur-[1px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/40" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 mb-3.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 hover:bg-white/25 hover:border-white/40 text-white text-xs font-bold shadow-md transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
            {/* Left Column (Title, Description, Highlights) */}
            <div className="lg:col-span-7 xl:col-span-8">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 border border-white/30 text-white text-[10px] sm:text-[11px] font-black tracking-widest uppercase mb-2.5 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>DOORSTEP HUB · VERIFIED SERVICES</span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-black text-white tracking-tight leading-[1.15] mb-2.5">
                {getTitle()}
              </h1>

              <p className="text-xs sm:text-sm md:text-[15px] !text-white/90 leading-relaxed font-normal max-w-2xl">
                {getDescription()}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-semibold text-white">
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white">
                  <Zap className="w-3.5 h-3.5 text-white" /> Same Day Service
                </span>
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> 4.8/5 Customer Rating
                </span>
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white">
                  🛡️ 30-90 Days Warranty
                </span>
              </div>
            </div>

            {/* Right Column: App Download Card with Dynamic Links */}
            <div className="lg:col-span-5 xl:col-span-4 flex justify-start lg:justify-end">
              <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 p-4 sm:p-5 rounded-2xl shadow-2xl">
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-white mb-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  <span>Doorstep Hub App</span>
                </div>
                <h3 className="text-base sm:text-lg font-black !text-white leading-snug">
                  Experience Faster Bookings on Mobile
                </h3>
                <p className="text-xs !text-white/85 mt-1 mb-3.5 leading-relaxed">
                  Track service technicians in real-time, get instant updates &amp; exclusive app offers.
                </p>

                {/* App Download Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={globalSettings?.playStore || globalSettings?.customerAndroidAppLink || DEFAULT_APP_LINKS.android}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 sm:h-11 w-full items-center justify-center overflow-hidden rounded-full border border-[#9ecbc3] bg-[#DEF2EF] shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 active:scale-95"
                    title="Get it on Google Play"
                  >
                    <Image
                      src="/andriod1.png"
                      alt="Google Play"
                      className="h-full w-full object-cover opacity-95 brightness-0 invert"
                     width={500} height={300} />
                  </a>

                  <a
                    href={globalSettings?.appStore || globalSettings?.customerIosAppLink || DEFAULT_APP_LINKS.ios}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 sm:h-11 w-full items-center justify-center overflow-hidden rounded-full border border-[#9ecbc3] bg-[#DEF2EF] shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 active:scale-95"
                    title="Download on App Store"
                  >
                    <Image
                      src="/apple2.png"
                      alt="App Store"
                      className="h-full w-full object-cover opacity-95 brightness-0 invert"
                     width={500} height={300} />
                  </a>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between text-[11px] text-white font-medium">
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span>4.8 / 5.0 Rating</span>
                  </span>
                  <span>50k+ Downloads</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Content */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-8 py-12">
        {!location && !isLoading && type === 'stores' ? (
          <div className="flex flex-col items-center justify-center py-20 bg-gradient-to-br from-[#1a1a1a] to-[#0f1614] rounded-[2.5rem] border border-white/10 backdrop-blur-sm shadow-2xl">
            <div className="p-6 rounded-full bg-white/5 mb-6">
              <MapPin className="h-12 w-12 text-[#04a99d] animate-pulse" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Service Location Needed</h2>
            <p className="text-white/60 text-center max-w-md mb-8 px-6 leading-relaxed">
              We need your location to show verified service centers and categories available in your area.
            </p>
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => detectLocation()}
              className="px-10 py-4 rounded-2xl bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-bold shadow-[0_0_30px_rgba(3,113,102,0.3)] hover:shadow-[0_0_40px_rgba(3,113,102,0.5)] transition-all"
            >
              Detect Location Automatically
            </motion.button>
          </div>
        ) : (
          <div className="flex gap-8">
            {/* Sidebar Filter - Desktop */}
            {enableRatingFilter && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="hidden lg:block w-80 flex-shrink-0"
              >
                <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-sm sticky top-24">
                  <h4 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                    <Filter className="w-5 h-5 text-[#037166]" />
                    Filters
                  </h4>

                  {/* Rating Filter */}
                  <div className="mb-6">
                    <h6 className="block text-gray-700 mb-3 text-sm font-semibold">Minimum Rating</h6>
                    <div className="space-y-2">
                      {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                        <button
                          key={rating}
                          onClick={() => handleRatingSelect(rating)}
                          className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${selectedRating === rating
                            ? 'bg-gradient-to-r from-[#037166] to-[#04a99d] border-[#037166] text-white font-semibold shadow-xs'
                            : 'bg-gray-50 border-gray-200/80 text-gray-700 hover:bg-gray-100 hover:border-gray-300'
                            }`}
                        >
                          <Star className={`w-4 h-4 fill-current ${selectedRating === rating ? 'text-amber-300' : 'text-amber-500'}`} />
                          <span className="text-sm font-medium">{rating}+ Stars</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reset Button */}
                  <button
                    onClick={() => setSelectedRating(null)}
                    className="w-full mt-4 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-all text-sm font-semibold"
                  >
                    Reset Filters
                  </button>
                </div>
              </motion.aside>
            )}

            {/* Mobile Filter Button */}
            {enableRatingFilter && (
              <button
                onClick={() => setFilterOpen(true)}
                className="lg:hidden fixed bottom-6 right-6 z-50 px-6 py-3 rounded-full bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-medium shadow-2xl flex items-center gap-2"
              >
                <Filter className="w-5 h-5" />
                Filters
              </button>
            )}

            {/* Main Content */}
            <div className="flex-1">
              {isLoading ? (
                <>
                  <ShimmerGrid type={type} />
                  <style jsx>{`
                      @keyframes shimmer {
                        0% { background-position: -200% 0; }
                        100% { background-position: 200% 0; }
                      }
                      .animate-shimmer {
                        background-size: 200% 100%;
                        animation: shimmer 1.5s infinite;
                      }
                    `}</style>
                </>
              ) : (
                <div className={type === 'categories' ? "grid grid-cols-1 md:grid-cols-2 gap-6" : type === 'featured' ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"}>
                  {type === 'categories' && categories
                    .map((category, index) => (
                      <Link
                        key={category._id || index}
                        href={`/${category.slug}`}
                        onClick={(e) => {
                          if (onCategoryClick) {
                            e.preventDefault();
                            onCategoryClick(category);
                          }
                        }}
                        className="group block cursor-pointer"
                      >
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          whileHover={{ y: -6 }}
                        >
                        <div className="flex flex-col sm:flex-row gap-4 p-2.5 rounded-2xl bg-white border border-gray-200 hover:border-[#037166] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
                          {/* Image Section */}
                          <div className="relative w-32 h-24 sm:w-40 sm:h-32 rounded-xl overflow-hidden flex-shrink-0 bg-[#0f1110]">
                            <Image
                              src={category.image}
                              alt={`${category.title} doorstep repair service`}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                             width={500} height={300} />
                          </div>

                          {/* Content Section */}
                          <div className="flex-1 py-0.5 flex flex-col justify-between min-w-0">
                            <div>
                              <div className="flex items-start justify-between mb-1.5 gap-2">
                                <h2 style={{ color: '#102B35' }} className="text-lg font-bold !text-[#102B35] group-hover:!text-[#00594F] transition-colors truncate">
                                  {category.title}
                                </h2>
                                <div className="flex items-center gap-1 bg-[#E6F7F4] px-1.5 py-0.5 rounded-lg border border-[#B2E7DF] flex-shrink-0">
                                  <Star className="w-3 h-3 fill-[#00594F] text-[#00594F]" />
                                  <span style={{ color: '#00594F' }} className="!text-[#00594F] text-[10px] font-bold">{category.rating || '4.8'}</span>
                                </div>
                              </div>
                              <p style={{ color: '#4B5563' }} className="!text-[#4B5563] text-xs sm:text-[13px] line-clamp-2 leading-relaxed">
                                {category.description || `Professional ${category.title} services by experts.`}
                              </p>
                            </div>

                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center gap-1.5 !text-[#00594F] text-[9px] font-semibold">
                                <Zap className="w-3 h-3 text-[#00594F]" />
                                <span style={{ color: '#00594F' }}>Verified Services</span>
                              </div>
                              <span className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-medium hover:shadow-lg transition-all text-[11px] flex items-center gap-1">
                                Book
                                <ArrowRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </div>
                        </motion.div>
                      </Link>
                    ))
                  }

                  {type === 'featured' && featuredServices
                    .filter(s => !selectedRating || (s.rating || 4.8) >= selectedRating)
                    .map((service, index) => (
                      <Link
                        key={service._id || index}
                        href={service.slug ? `/${service.slug}` : `/appliances/detail/${service._id}`}
                        onClick={(e) => {
                          if (onServiceClick) {
                            e.preventDefault();
                            onServiceClick(service._id, service.categoryName, service.subcategoryName, service.slug);
                          }
                        }}
                        className="group block cursor-pointer h-full"
                      >
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.04 }}
                          whileHover={{ y: -4 }}
                          className="h-full"
                        >
                        <div className="flex flex-col rounded-2xl bg-white border border-gray-200 hover:border-[#037166]/60 shadow-xs hover:shadow-lg transition-all duration-300 h-full overflow-hidden">
                          <div className="relative aspect-[16/10] w-full overflow-hidden flex-shrink-0 bg-gray-100 border-b border-gray-100">
                            <Image
                              src={imageLoader({ src: service.mainImage || service.image })}
                              alt={service.serviceName || 'Featured Service'}
                              unoptimized
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = getServiceFallbackImage(service.categoryName, service.serviceName);
                              }}
                             width={500} height={300} />
                            <div className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#037166] to-[#04a99d] text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
                              <Zap className="w-2.5 h-2.5" />
                              {service.serviceDelhiveryType || 'Featured'}
                            </div>
                          </div>
                          <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
                            <div>
                              <div className="flex items-start justify-between mb-1.5 gap-2">
                                <h4 className="text-sm sm:text-base font-bold text-gray-900 group-hover:text-[#037166] transition-colors line-clamp-2 leading-snug">
                                  {service.serviceName}
                                </h4>
                                <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200/80 flex-shrink-0">
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                  <span className="text-gray-900 font-bold text-[11px]">{service.rating || 4.8}</span>
                                </div>
                              </div>
                              <p className="text-gray-500 text-xs mb-1.5 line-clamp-1 font-medium">
                                {service.totalOrders || '2.5k+'} Services Booked
                              </p>
                              <p className="text-gray-600 text-xs line-clamp-2 leading-relaxed">
                                {typeof window !== 'undefined' && typeof DOMPurify?.sanitize === 'function'
                                  ? DOMPurify.sanitize(service.description || '', { ALLOWED_TAGS: [] })
                                  : String(service.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}
                              </p>
                            </div>

                            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
                              <span className="text-[11px] font-semibold text-[#037166]">Verified Doorstep</span>
                              <span className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-semibold hover:shadow-md transition-all text-xs flex items-center gap-1">
                                Book
                                <ArrowRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </div>
                        </motion.div>
                      </Link>
                    ))}

                  {type === 'stores' && stores
                    .filter(s => !selectedRating || s.rating >= selectedRating)
                    .map((store, index) => (
                      <motion.div
                        key={store.id || index}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -8 }}
                        onClick={() => onStoreClick?.(store.slug || store.id)}
                        className="group cursor-pointer"
                      >
                        <div className="rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-[#1a1a1a] border border-white/10 h-full">
                          <div className="relative h-48 overflow-hidden">
                            <Image
                              src={store.image}
                              alt={store.name}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                             width={500} height={300} />
                          </div>
                          <div className="p-6">
                            <h4 className="text-xl font-bold text-white mb-2 group-hover:text-[#04a99d] transition-colors line-clamp-1">
                              {store.name}
                            </h4>
                            <p className="text-white/60 text-sm mb-4 flex items-center gap-2 line-clamp-1">
                              <MapPin className="w-4 h-4 text-[#04a99d]" />
                              {store.address}
                            </p>
                            <div className="flex items-center gap-1 mb-4">
                              <Star className="w-4 h-4 fill-[#04a99d] text-[#04a99d]" />
                              <span className="text-white font-medium">{store.rating}</span>
                              <span className="text-white/40">({store.reviews} reviews)</span>
                            </div>
                            <button className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-medium hover:shadow-lg hover:shadow-[#037166]/30 transition-all flex items-center justify-center gap-2">
                              Book Service
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}

                  {type === 'recent' && recentServices
                    .filter(s => !selectedRating || (s.rating || 4.5) >= selectedRating)
                    .map((service, index) => (
                      <motion.div
                        key={service.id || index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className="group cursor-pointer h-full"
                        onClick={() => onServiceClick?.(service.id, service.categoryName, service.subcategoryName, service.slug)}
                      >
                        <div className="relative h-full rounded-2xl overflow-hidden bg-gradient-to-br from-[#1a1a1a] to-[#0f1614] border border-white/10 shadow-lg">
                          <div className="relative h-48 overflow-hidden">
                            <Image
                              src={service.image}
                              alt={service.title}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                             width={500} height={300} />
                            <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
                              <Star className="w-4 h-4 text-[#04a99d] fill-[#04a99d]" />
                              <span className="text-sm font-medium text-white">4.8</span>
                            </div>
                          </div>
                          <div className="p-6">
                            <h4 className="text-xl font-bold text-white mb-2 group-hover:text-[#04a99d] transition-colors line-clamp-1">
                              {service.title}
                            </h4>
                            <p className="text-white/60 text-sm mb-4 line-clamp-2">{service.description}</p>
                            <div className="flex items-center justify-between mt-auto">
                              <button className="px-6 py-2 rounded-lg bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-medium hover:shadow-lg transition-all text-sm flex items-center gap-2">
                                Book Now
                                <ArrowRight className="w-3 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        <AnimatePresence>
          {filterOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setFilterOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30 }}
                className="fixed bottom-0 left-0 right-0 z-50 max-h-[80vh] overflow-y-auto bg-white rounded-t-3xl border-t border-gray-200 p-6 lg:hidden shadow-2xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Filter className="w-5 h-5 text-[#037166]" />
                    Filters
                  </h4>
                  <button
                    onClick={() => setFilterOpen(false)}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-700" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <h6 className="block text-gray-700 mb-3 text-sm font-semibold">Minimum Rating</h6>
                    <div className="space-y-2">
                      {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                        <button
                          key={rating}
                          onClick={() => {
                            handleRatingSelect(rating);
                            setFilterOpen(false);
                          }}
                          className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${selectedRating === rating
                            ? 'bg-gradient-to-r from-[#037166] to-[#04a99d] border-[#037166] text-white font-semibold'
                            : 'bg-gray-50 border-gray-200 text-gray-700'
                            }`}
                        >
                          <Star className={`w-4 h-4 fill-current ${selectedRating === rating ? 'text-amber-300' : 'text-amber-500'}`} />
                          <span className="text-sm">{rating}+ Stars</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setFilterOpen(false)}
                    className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-medium"
                  >
                    Apply Filters
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </section>

      {/* 3 Value Sections */}
      <ApplianceHowItWorks />
      <ApplianceComparison />
      <PaymentMethodsSection />
    </motion.div>
  );
}
