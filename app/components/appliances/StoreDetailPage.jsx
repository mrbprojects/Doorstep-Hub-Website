'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { useRouter } from 'next/navigation';
import { GoogleMap, Marker } from '@react-google-maps/api';
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Award,
  CheckCircle,
  Shield,
  Users,
  Calendar,
  X,
  Check,
  Sparkles, CheckCheck, Loader2, Store,
  VerifiedIcon,
  Smartphone,
  Download,
  Wrench,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Search,
  Layers,
  MessageCircle,
  Zap,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';
import { useServiceCart } from '@/context/ServiceCartContext';
import { AdSenseUnit } from '@/components/sell-buy/ads/AdSenseUnit';
import { ADSENSE_CONFIG } from '@/config/adsense';
import { useLocationContext } from '@/context/LocationContext';
import DOMPurify from 'dompurify';

const sanitizeHtml = (html, options) => {
  if (!html || typeof html !== 'string') return '';
  if (typeof DOMPurify?.sanitize === 'function') {
    return options ? DOMPurify.sanitize(html, options) : DOMPurify.sanitize(html);
  }
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, '');
};
import { AmcServiceCoverage } from '@/components/amc/AmcServiceCoverage';
import { fetchCategories, fetchSubcategoriesByCategorySlug } from '@/lib/api';
import { getImageUrl } from '@/config/env';

const DEFAULT_APPLIANCE_SUBCATEGORIES = [
  {
    _id: 'sub_tv',
    title: 'TV Repair & Installation',
    subtitle: 'LED, LCD, Smart TV, Screen, Motherboard & Sound fixes',
    icon: '📺',
    badge: 'Popular',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_ac',
    title: 'AC Repair & Deep Jet Service',
    subtitle: 'Deep Jet Cleaning, Gas Refill, Cooling & PCB repair',
    icon: '❄️',
    badge: 'Seasonal Deal',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_wm',
    title: 'Washing Machine Service',
    subtitle: 'Front & Top load, Drum, Motor, Drainage & PCB issues',
    icon: '🧺',
    badge: 'Quick Fix',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_fridge',
    title: 'Refrigerator Repair',
    subtitle: 'Single & Double Door, Compressor, Gas charging & Cooling',
    icon: '🧊',
    badge: 'Fast Support',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_micro',
    title: 'Microwave & Kitchen Care',
    subtitle: 'Heating issues, Magnetron, Turntable & Control Panel repair',
    icon: '🍲',
    badge: 'Expert Care',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_ro',
    title: 'Water Purifier (RO) Service',
    subtitle: 'Filter change, Membrane replacement, TDS & Taste control',
    icon: '💧',
    badge: 'Essential',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_chimney',
    title: 'Kitchen Chimney Service',
    subtitle: 'Deep duct cleaning, motor repair, filter change & oil cup fix',
    icon: '💨',
    badge: 'Trending',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_geyser',
    title: 'Geyser & Water Heater',
    subtitle: 'Thermostat replacement, element repair, water leak & scaling',
    icon: '🔥',
    badge: 'Verified',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_hob',
    title: 'Gas Stove & Kitchen Hob',
    subtitle: 'Burner cleaning, flame issues, gas leak & auto-ignition repair',
    icon: '⚡',
    badge: 'Top Rated',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_cooler',
    title: 'Air Cooler Repair & Pump',
    subtitle: 'Motor rewinding, pump replacement, wiring & pad cleaning',
    icon: '🌬️',
    badge: 'Quick Fix',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_dish',
    title: 'Dishwasher Maintenance',
    subtitle: 'Spray arm, water leakage, drainage pump & error code repair',
    icon: '🍽️',
    badge: 'Specialist',
    href: '/appliance-repairs',
  },
  {
    _id: 'sub_inverter',
    title: 'Inverter & UPS Service',
    subtitle: 'Battery charging, backup issues, PCB fix & wiring check',
    icon: '🔋',
    badge: 'Safe & Verified',
    href: '/appliance-repairs',
  },
];

// ── Map Configuration ──
const MAP_CONTAINER_STYLE = { width: '100%', height: '100%' };

const MAP_OPTIONS = {
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: true,
  styles: [
    { featureType: 'all', elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
    { featureType: 'all', elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
    { featureType: 'all', elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
    { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
    { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9c9c9' }] },
    { featureType: 'transit', elementType: 'geometry.fill', stylers: [{ color: '#037166' }] },
    { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
    { featureType: 'poi.park', elementType: 'labels.text', stylers: [{ visibility: 'off' }] },
    { featureType: 'transit.station.bus', stylers: [{ visibility: 'off' }] },
  ],
};

const GREEN_DOT = {
  url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
  scaledSize: { width: 44, height: 44 },
  anchor: { x: 22, y: 44 },
};

const CENTER_LOGO = {
  url: '/servicecenterpointlogo.png',
  scaledSize: { width: 38, height: 50 },
  anchor: { x: 19, y: 50 },
};

const getServiceFallbackImage = (name = '', subcategoryName = '') => {
  const n = (name || '').toLowerCase();
  const sub = (subcategoryName || '').toLowerCase();
  const text = `${n} ${sub}`;

  // 1. Laptop / Computer
  if (text.includes('laptop') || text.includes('desktop') || text.includes('computer') || text.includes('pc')) {
    return 'https://api.doorstephub.com/uploads/ondemandservice/LAPTOP_Display_Screen_Issues.webp';
  }

  // 2. TV / Display
  if (text.includes('tv') || text.includes('television') || text.includes('led') || text.includes('lcd')) {
    return 'https://api.doorstephub.com/uploads/ondemandservice/LCD_TV_No_Display_Black_Screen.webp';
  }

  // 3. Washing Machine
  if (text.includes('wash') || text.includes('laundry')) {
    return 'https://api.doorstephub.com/uploads/ondemandservice/Front_Load_Washing_Machine_Power_Start-Up_Problems-2.webp';
  }

  // 4. AC / Air Conditioning
  if (text.includes('ac') || text.includes('air condition')) {
    return 'https://api.doorstephub.com/uploads/ondemandservice/1780559101996-0302365222-TV_Installation_and_Wall_Mounting_Service.webp';
  }

  // 5. Geyser / Water Heater
  if (text.includes('geyser') || text.includes('heater')) {
    return 'https://api.doorstephub.com/uploads/service_requests/Electric_Geyser_Repair_Geyser_Installation_Uninstallation.webp';
  }

  // 6. Water Purifier
  if (text.includes('purifier') || text.includes('ro') || text.includes('water')) {
    return 'https://api.doorstephub.com/uploads/ondemandservice/TDS_fluctuates_or_inconsistent_readings-2.webp';
  }

  // 7. Refrigerator (Default appliance fallback)
  return 'https://api.doorstephub.com/uploads/ondemandsubcategory/Double_Door_Refrigerator_Repair.webp';
};

const resolveServiceImageUrl = (imagePath, serviceName = '', subcategoryName = '') => {
  const fallback = getServiceFallbackImage(serviceName, subcategoryName);
  if (!imagePath || typeof imagePath !== 'string' || !imagePath.trim()) return fallback;
  return getImageUrl(imagePath.trim(), fallback);
};

function extractStorePayload(data) {
  if (!data?.success) return null;
  const center = data.nearByServiceCenters?.[0] || data.data || data.serviceCenter || null;
  if (!center) return null;

  const centerId = center?._id || center?.id || (Array.isArray(data.services) && data.services[0]?.providerId) || null;
  const mappedServices = Array.isArray(data.services)
    ? data.services.map(s => ({
        id: s._id || s.id,
        name: s.name || s.title,
        description: s.description || s.bio,
        price: s.price || s.minFare || s.inspectionCost || 0,
        image: s.image || s.logo,
        rating: s.rating || 4.5,
        totalOrders: s.totalOrders || 0,
        duration: s.duration || '60 mins',
        subcategoryName: s.subcategoryName,
        subcategoryId: s.subcategoryId || s.subCategoryId || null,
        categoryId: s.categoryId || s.bookingCategoryId || null,
        categoryName: s.categoryName || s.bookingCategoryName || '',
        bannerImages: s.banner_images || []
      }))
    : [];

  let portfolioUrls = (data.portfolio?.images || [])
    .map((img) => {
      const path = typeof img === 'object' && img?.path ? img.path : img;
      if (!path || typeof path !== 'string' || path.includes('default_image.jpg')) return null;
      return getImageUrl(path);
    })
    .filter(Boolean);

  if (portfolioUrls.length === 0 && Array.isArray(data.services) && data.services.length > 0) {
    portfolioUrls = data.services
      .map(s => s.image ? getImageUrl(s.image) : null)
      .filter(Boolean)
      .slice(0, 8);
  }

  return {
    center,
    centerId,
    services: mappedServices,
    reviews: data.reviews || center?.reviews || [],
    portfolioUrls,
    bannerImage: data.banner_image ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${data.banner_image}` : '',
    aboutBio: data.about?.bio || '',
    locationData: data.location || null,
  };
}

export function StoreDetailPage({ storeId, serviceId, onBack, initialData = null }) {
  const initialStore = extractStorePayload(initialData);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('Service Rates');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [reviewsToShow] = useState(3);
  const [selectedPackages, setSelectedPackages] = useState(() => (serviceId ? [serviceId] : []));
  const [prevServiceId, setPrevServiceId] = useState(serviceId);
  if (serviceId && prevServiceId !== serviceId) {
    setPrevServiceId(serviceId);
    setSelectedPackages((prev) => (prev.includes(serviceId) ? prev : [serviceId]));
  }
  const [faqActiveIndex, setFaqActiveIndex] = useState(null);

  // API data state (hydrated immediately from SSR when available)
  const [loading, setLoading] = useState(!initialStore);
  const [loadingServices, setLoadingServices] = useState(false);
  const [centerData, setCenterData] = useState(initialStore?.center || null);
  const [resolvedProviderId, setResolvedProviderId] = useState(initialStore?.centerId || null); // Always a real MongoDB _id
  const [services, setServices] = useState(initialStore?.services || []);
  const [allServices, setAllServices] = useState(initialStore?.services || []);
  const [reviews, setReviews] = useState(initialStore?.reviews || []);
  const [portfolioImages, setPortfolioImages] = useState(initialStore?.portfolioUrls || []);
  const [bannerImage, setBannerImage] = useState(initialStore?.bannerImage || '');
  const [aboutBio, setAboutBio] = useState(initialStore?.aboutBio || '');
  const [locationData, setLocationData] = useState(initialStore?.locationData || null);
  const [globalSettings, setGlobalSettings] = useState(null);

  // Subcategory & category filtering states
  const [subcategories, setSubcategories] = useState([]);
  const [selectedCategoryKey, setSelectedCategoryKey] = useState('all');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('all');
  const [rateSearchQuery, setRateSearchQuery] = useState('');
  const [, setLoadingSubcategories] = useState(false);
  const [, setLoadingAddons] = useState(false);

  // Tabs scroll reference and logic
  const tabsRef = useRef(null);
  

  // Subcategory horizontal scroll ref & state
  const subcatScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [dynamicApplianceSubcategories, setDynamicApplianceSubcategories] = useState(DEFAULT_APPLIANCE_SUBCATEGORIES);

  const checkSubcatScroll = useCallback(() => {
    if (subcatScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = subcatScrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  }, []);

  const scrollSubcategories = (direction) => {
    if (subcatScrollRef.current) {
      const scrollAmount = subcatScrollRef.current.clientWidth * 0.85;
      subcatScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(checkSubcatScroll, 400);
    }
  };

  // Addons popup state
  const [showAddonsPopup, setShowAddonsPopup] = useState(false);
  const [currentService, setCurrentService] = useState(null);
  const [addonsData, setAddonsData] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);

  // Get service cart functions from context
  const { addToCart: addToServiceCart, clearCart } = useServiceCart();
  // Get user's real location
  const { location, isMapsLoaded } = useLocationContext();

  // Handle subcategory filtering (never toggles full-page loading so scroll position stays stable)
  const handleSubcategoryTabChange = useCallback(async (subcatId) => {
    setSelectedSubcategoryId(subcatId);

    // Filter in-memory immediately when allServices is already loaded
    if (allServices.length > 0) {
      if (!subcatId || subcatId === 'all') {
        setServices(allServices);
        return;
      }
      const inMemoryMatches = allServices.filter(
        (s) => String(s.subcategoryId) === String(subcatId) || s.subcategoryName === subcatId
      );
      if (inMemoryMatches.length > 0) {
        setServices(inMemoryMatches);
        return;
      }
    }

    setLoadingServices(true);
    try {
      const providerId = resolvedProviderId || storeId;
      let url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/service_center_services/${providerId}`;
      if (subcatId && subcatId !== 'all') {
        url += `?subcategoryId=${subcatId}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          const rawServices = data.services || data.data?.services || [];
          const mappedServices = rawServices.map(s => ({
            id: s._id || s.id,
            name: s.name || s.title,
            description: s.description || s.bio,
            price: s.price || s.minFare || s.inspectionCost || 0,
            image: s.image || s.logo,
            rating: s.rating || 4.5,
            totalOrders: s.totalOrders || 0,
            duration: s.duration || '60 mins',
            subcategoryName: s.subcategoryName,
            subcategoryId: s.subcategoryId || s.subCategoryId || null,
            categoryId: s.categoryId || s.bookingCategoryId || null,
            categoryName: s.categoryName || s.bookingCategoryName || '',
            bannerImages: s.banner_images || []
          }));
          setServices(mappedServices);
          if (!subcatId || subcatId === 'all') {
            setAllServices(mappedServices);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching filtered services:', error);
      toast.error('Failed to load services for this subcategory');
    } finally {
      setLoadingServices(false);
    }
  }, [resolvedProviderId, storeId, allServices]);

  // Fetch subcategories once resolvedProviderId is determined
  useEffect(() => {
    const fetchSubcategories = async () => {
      if (!resolvedProviderId) return;
      setLoadingSubcategories(true);
      try {
        const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/service_center_subcategories/${resolvedProviderId}`;
        console.log('Fetching subcategories from:', url);
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          console.log('Subcategories loaded:', data);
          if (data.success) {
            const list = data.subcategories || data.data || [];
            setSubcategories(list);
          }
        }
      } catch (error) {
        console.error('Error fetching subcategories:', error);
      } finally {
        setLoadingSubcategories(false);
      }
    };

    fetchSubcategories();
  }, [resolvedProviderId, handleSubcategoryTabChange]);

  // Load all appliance repair subcategories dynamically for the exploration carousel
  useEffect(() => {
    let isMounted = true;
    const loadDynamicSubcategories = async () => {
      try {
        const cats = await fetchCategories(location);
        if (!isMounted || !Array.isArray(cats) || cats.length === 0) return;

        const results = await Promise.allSettled(
          cats.slice(0, 10).map((cat) =>
            fetchSubcategoriesByCategorySlug(cat.slug, location).then((subs) => ({
              catName: cat.name,
              catSlug: cat.slug,
              subs,
            }))
          )
        );

        if (!isMounted) return;
        const merged = [];
        const badgeList = ['Popular', 'Quick Fix', 'Seasonal Deal', 'Fast Support', 'Expert Care', 'Essential', 'Top Rated', 'Verified'];
        const iconList = ['📺', '❄️', '🧺', '🧊', '🍲', '💧', '💨', '🔥', '⚡', '🌬️', '🍽️', '🔋'];
        let idx = 0;

        results.forEach((res) => {
          if (res.status === 'fulfilled' && Array.isArray(res.value?.subs)) {
            res.value.subs.forEach((sub) => {
              merged.push({
                _id: sub._id,
                title: sub.name,
                subtitle: sub.title || sub.description || `Expert doorstep repair & service for ${sub.name}`,
                icon: sub.image ? (
                  <Image
                    src={getImageUrl(sub.image)}
                    alt={sub.name}
                    className="w-7 h-7 object-contain rounded-lg"
                   width={28} height={28} />
                ) : iconList[idx % iconList.length],
                badge: badgeList[idx % badgeList.length],
                href: sub.slug ? `/${sub.slug}` : `/appliance-repairs`,
              });
              idx++;
            });
          }
        });

        if (merged.length > 0) {
          setDynamicApplianceSubcategories(merged);
        }
      } catch (err) {
        console.error('Failed to load dynamic appliance subcategories:', err);
      }
    };

    loadDynamicSubcategories();
    return () => {
      isMounted = false;
    };
  }, [location]);

  // Fetch service center details from API
  useEffect(() => {
    let interval;
    if (lightboxIndex !== null && portfolioImages.length > 1) {
      interval = setInterval(() => {
        setLightboxIndex((prev) => (prev + 1) % portfolioImages.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [lightboxIndex, portfolioImages.length]);

  useEffect(() => {
    // Already hydrated from Server Component initialData — avoid re-fetching or flashing fallback
    if (initialData?.success && extractStorePayload(initialData)) {
      return;
    }

    const applyStoreData = (parsed) => {
      setCenterData(parsed.center);
      if (parsed.centerId) {
        setResolvedProviderId(prev => prev || parsed.centerId);
      }
      if (parsed.services.length > 0) {
        setServices(parsed.services);
        setAllServices(parsed.services);
      }
      setReviews(parsed.reviews);
      setPortfolioImages(parsed.portfolioUrls);
      if (parsed.bannerImage) {
        setBannerImage(parsed.bannerImage);
      }
      setAboutBio(parsed.aboutBio);
      setLocationData(parsed.locationData);
    };

    const fetchCenterDetails = async () => {
      setLoading(true);
      try {
        const isMongoId = /^[0-9a-fA-F]{24}$/.test(storeId);
        if (isMongoId) {
          setResolvedProviderId(storeId);
        }

        // Try direct lookup by slug or ID first so we don't depend on location hydration
        let directData = null;
        try {
          const directRes = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/service_center_services/${storeId}`,
            { method: 'GET', headers: { 'Content-Type': 'application/json' } }
          );
          if (directRes.ok) {
            directData = await directRes.json();
          }
        } catch {
          // Fall back to nearby resolution below
        }

        const directParsed = extractStorePayload(directData);
        if (directParsed) {
          applyStoreData(directParsed);
          return;
        }

        // Fallback: resolve slug to MongoDB _id via nearby centers if direct slug fetch didn't match
        if (!isMongoId) {
          const centersRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/get_service_center`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              lattitude: location?.lat ?? 17.3850,
              longitude: location?.lng ?? 78.4867,
              page: 1,
              limit: 100
            })
          });
          const centersData = await centersRes.json();
          if (centersData.success && Array.isArray(centersData.nearByServiceCenters)) {
            const generateSlug = (name) => name?.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]/g, '') || '';
            const matched = centersData.nearByServiceCenters.find(c =>
              c.slug === storeId ||
              c._id === storeId ||
              generateSlug(c.business_name || c.name) === storeId
            );
            if (matched) {
              setResolvedProviderId(matched._id);
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/service_center_services/${matched._id}`,
                { method: 'GET', headers: { 'Content-Type': 'application/json' } }
              );
              if (res.ok) {
                const fallbackData = await res.json();
                const fallbackParsed = extractStorePayload(fallbackData);
                if (fallbackParsed) {
                  applyStoreData(fallbackParsed);
                }
              }
            }
          }
        }
      } catch (error) {
        console.warn('[StoreDetailPage] Service center slug not directly found, falling back to instant doorstep booking view:', error);
      } finally {
        setLoading(false);
      }
    };

    if (storeId) {
      fetchCenterDetails();
    }
  }, [storeId, initialData, location?.lat, location?.lng]);

  // Fetch Global Settings for App Links
  useEffect(() => {
    const fetchGlobalSettings = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/get_global_settings`);
        const data = await response.json();
        if (data.success && data.policy) {
          setGlobalSettings(data.policy);
        }
      } catch (error) {
        console.error('Error fetching global settings:', error);
      }
    };
    fetchGlobalSettings();
  }, []);

  // Keep users on the detail route if center data is temporarily unavailable.
  // The previous forced redirect caused valid slug detail views to bounce to home.


  // Get center data or use fallback
  const center = centerData || {
    firstName: 'Loading',
    lastName: '...',
    address: 'Loading address...',
    avgRating: 0,
    totalRatings: 0,
    totalOrders: 0,
    BasePrice: 0,
    inspectionCost: 0,
    serviceBookingCost: 0
  };
  const whatsappLink = 'https://wa.me/918886688666';
  const businessName = center.business_name || `${center.firstName || ''} ${center.lastName || ''}`.trim() || 'Service Center';

  const handleSelectPackage = (packageId) => {
    setSelectedPackages(prev =>
      prev.includes(packageId)
        ? prev.filter(id => id !== packageId)
        : [...prev, packageId]
    );
  };

  // Fetch service addons
  const fetchServiceAddons = async (serviceId) => {
    setLoadingAddons(true);
    try {
      console.log('Fetching addons for service:', serviceId);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/service-addons`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            serviceIds: [serviceId],
            providerId: resolvedProviderId || storeId
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch addons');
      }

      const data = await response.json();
      console.log('Addons API response:', data);

      if (data.success && data.data && data.data.length > 0) {
        return data.data[0]; // Return first item with addons
      }
      return null;
    } catch (error) {
      console.error('Error fetching addons:', error);
      return null;
    } finally {
      setLoadingAddons(false);
    }
  };

  const handleAddToCart = async (service) => {
    console.log('Add to cart clicked for service:', service);
    // Mark package as selected and show instant confirmation toast
    setSelectedPackages(prev => (prev.includes(service.id) ? prev : [...prev, service.id]));
    toast.success(`You selected "${service.name || 'this service'}"`);
    // Store current service
    setCurrentService(service);

    // Check for addons
    const addons = await fetchServiceAddons(service.id);

    if (addons && addons.addons && addons.addons.length > 0) {
      // Show popup if addons exist
      console.log('Showing addons popup with data:', addons);
      setAddonsData(addons);
      setSelectedAddons([]); // Reset selected addons
      setShowAddonsPopup(true);
    } else {
      // No addons, add directly to cart
      console.log('No addons found, adding directly to cart');
      addServiceToCart(service, []);
    }
  };

  const addServiceToCart = async (service, addons = []) => {
    try {
      // Step 1: Clear the cart first
      console.log('Clearing cart before adding new items...');
      await clearCart();

      // Step 2: Add parent service
      console.log('Adding parent service to cart:', service);
      const parentAdded = await addToServiceCart(
        resolvedProviderId || storeId, // Use real MongoDB _id, not slug
        service.id,                    // itemId
        'service',                     // itemType
        1                              // quantity
      );

      if (!parentAdded) {
        toast.error('Failed to add service to cart');
        return;
      }

      // Step 3: Add selected addons
      if (addons.length > 0) {
        console.log('Adding addons to cart:', addons);
        for (const addon of addons) {
          await addToServiceCart(
            resolvedProviderId || storeId, // Use real MongoDB _id, not slug
            addon._id,                     // itemId (addons use _id)
            'addon',                       // itemType
            1,                             // quantity
            service.id                     // parentServiceId
          );
        }
      }

      // Close popup and navigate to address
      setShowAddonsPopup(false);
      localStorage.setItem('service_cart_flow', 'true');
      router.push('/appliances/address');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add items to cart');
    }
  };

  const handleContinueWithAddons = () => {
    if (currentService) {
      const selected = addonsData.addons.filter(addon =>
        selectedAddons.includes(addon._id)
      );
      addServiceToCart(currentService, selected);
    }
  };

  const handleSkipAddons = () => {
    if (currentService) {
      addServiceToCart(currentService, []);
    }
  };

  const toggleAddonSelection = (addonId) => {
    setSelectedAddons(prev =>
      prev.includes(addonId)
        ? prev.filter(id => id !== addonId)
        : [...prev, addonId]
    );
  };

  const handleContinueBooking = async () => {
    if (selectedPackages.length === 0) {
      toast.error('Please select at least one service');
      return;
    }

    setLoading(true);
    try {
      // Step 1: Clear the cart first
      console.log('Clearing cart before adding multiple items...');
      await clearCart();

      // Step 2: Add all selected services
      const servicesToAdd = services.filter(s => selectedPackages.includes(s.id));
      console.log('Adding multiple services to cart:', servicesToAdd);

      for (const service of servicesToAdd) {
        await addToServiceCart(
          resolvedProviderId || storeId,
          service.id,
          'service',
          1
        );
      }

      // Step 3: Navigate to address
      localStorage.setItem('service_cart_flow', 'true');
      router.push('/appliances/address');
    } catch (error) {
      console.error('Error in multiple selection cart update:', error);
      toast.error('Failed to update cart');
    } finally {
      setLoading(false);
    }
  };

  const resolveApplianceCategory = (name = '', explicitCategory = '') => {
    if (explicitCategory && typeof explicitCategory === 'string' && explicitCategory.trim()) {
      return explicitCategory.trim();
    }
    const n = String(name || '').toLowerCase();
    if (/tv|television|led|lcd|oled|qled/.test(n)) return 'Television & Display';
    if (/fridge|refrigerator|deep freezer/.test(n)) return 'Refrigerator & Cooling';
    if (/wash|laundry|dryer/.test(n)) return 'Washing Machine & Laundry';
    if (/oven|microwave|otg|grill/.test(n)) return 'Microwave & Oven';
    if (/\bac\b|air condition|split ac|window ac|cooler/.test(n)) return 'AC & Air Cooling';
    if (/geyser|water heater/.test(n)) return 'Geyser & Water Heater';
    if (/chimney|hob|gas stove|ro|purifier|mixer|dishwasher/.test(n)) return 'Kitchen Appliances';
    if (/laptop|computer|desktop|pc|printer/.test(n)) return 'Laptop & Computer';
    return 'Appliance Services';
  };

  const categoryTree = useMemo(() => {
    const groups = new Map();
    const sourceServices = allServices.length > 0 ? allServices : services;

    const addSubcat = (subId, subName, explicitCat) => {
      if (!subName) return;
      const catName = resolveApplianceCategory(subName, explicitCat);
      const catKey = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      if (!groups.has(catKey)) {
        groups.set(catKey, { key: catKey, name: catName, subcategories: new Map() });
      }
      const group = groups.get(catKey);
      const key = String(subId || subName);
      if (!group.subcategories.has(key)) {
        const count = sourceServices.filter(
          (s) => (subId && String(s.subcategoryId) === String(subId)) || s.subcategoryName === subName
        ).length;
        group.subcategories.set(key, {
          id: subId || subName,
          name: subName,
          count,
          categoryKey: catKey,
        });
      }
    };

    subcategories.forEach((sub) => {
      const id = sub.subcategoryId || sub._id || sub.id;
      addSubcat(id, sub.name, sub.categoryName);
    });

    sourceServices.forEach((s) => {
      if (s.subcategoryName || s.subcategoryId) {
        addSubcat(s.subcategoryId, s.subcategoryName || 'General Service', s.categoryName);
      }
    });

    return Array.from(groups.values()).map((g) => {
      const subList = Array.from(g.subcategories.values());
      const catCount = sourceServices.filter((s) => {
        const cName = resolveApplianceCategory(s.subcategoryName || s.name, s.categoryName);
        return cName.toLowerCase().replace(/[^a-z0-9]+/g, '-') === g.key;
      }).length;
      return {
        key: g.key,
        name: g.name,
        count: catCount,
        subcategories: subList,
      };
    });
  }, [subcategories, allServices, services]);

  const handleSelectAllCategories = () => {
    setSelectedCategoryKey('all');
    setSelectedSubcategoryId('all');
    if (allServices.length > 0) {
      setServices(allServices);
    } else {
      handleSubcategoryTabChange('all');
    }
  };

  const handleSelectCategory = (catKey) => {
    setSelectedCategoryKey(catKey);
    setSelectedSubcategoryId('all');
    if (allServices.length > 0) {
      const filtered = allServices.filter((s) => {
        const cName = resolveApplianceCategory(s.subcategoryName || s.name, s.categoryName);
        return cName.toLowerCase().replace(/[^a-z0-9]+/g, '-') === catKey;
      });
      setServices(filtered);
    } else {
      handleSubcategoryTabChange('all');
    }
  };

  const handleSelectSubcategory = (catKey, subId) => {
    setSelectedCategoryKey(catKey);
    handleSubcategoryTabChange(subId);
  };

  const displayedServices = useMemo(() => {
    const q = rateSearchQuery.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        (s.name || '').toLowerCase().includes(q) ||
        (s.subcategoryName || '').toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q)
    );
  }, [services, rateSearchQuery]);

  const ShimmerServiceCard = () => (
    <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="w-full sm:w-40 h-36 sm:h-28 rounded-xl bg-slate-200 animate-pulse shrink-0" />
      <div className="flex-1 space-y-2.5">
        <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
        <div className="h-5 w-2/3 bg-slate-200 rounded animate-pulse" />
        <div className="h-3.5 w-full bg-slate-100 rounded animate-pulse" />
      </div>
      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
        <div className="h-6 w-16 bg-slate-200 rounded animate-pulse" />
        <div className="h-10 w-32 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    </div>
  );


  if (loading) {
    return (
      <div className="appliance-detail-page min-h-screen pt-24 pb-20 bg-gray-50/30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back button skeleton */}
          <div className="h-9 w-20 bg-gray-200 rounded-full animate-pulse mb-6" />
          {/* Hero skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-[4.5fr_3.8fr_1.7fr] gap-6 mb-8">
            <div className="h-[250px] rounded-2xl bg-gray-200 animate-pulse" />
            <div className="h-[250px] rounded-2xl bg-gray-100 animate-pulse" />
            <div className="h-[250px] rounded-2xl bg-gray-100 animate-pulse" />
          </div>
          {/* Content skeleton */}
          <div className="grid lg:grid-cols-[1fr_360px] gap-8">
            <div className="space-y-4">
              <div className="h-10 w-2/3 bg-gray-200 rounded-xl animate-pulse" />
              <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
              <div className="h-4 w-4/5 bg-gray-100 rounded animate-pulse" />
              {[1,2,3].map(i => (
                <div key={i} className="h-28 rounded-2xl bg-gray-100 animate-pulse" />
              ))}
            </div>
            <div className="space-y-4">
              <div className="h-48 rounded-2xl bg-gray-100 animate-pulse" />
              <div className="h-14 rounded-2xl bg-gray-200 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!centerData) {
    const formattedTitle = storeId
      ? storeId
          .replace(/[-_]+/g, ' ')
          .trim()
          .split(' ')
          .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ')
      : 'Doorstep Appliance Repair & Service';

    const playStoreUrl =
      globalSettings?.customerAndroidAppLink ||
      'https://play.google.com/store/apps/details?id=com.doorstephub.customer&pcampaignid=web_share';
    const appStoreUrl =
      globalSettings?.customerIosAppLink ||
      'https://apps.apple.com/in/app/doorstep-hub/id6475340236';

    return (
      <div className="appliance-detail-page min-h-screen pt-20 pb-20 bg-[#F8FAFC]">
        {/* Top Breadcrumb */}
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 flex-wrap">
            <button onClick={() => router.push('/')} className="hover:text-[#037166] transition-colors">Home</button>
            <span>/</span>
            <button onClick={() => router.push('/appliance-repairs')} className="hover:text-[#037166] transition-colors">Appliance Repairs</button>
            <span>/</span>
            <span className="text-gray-800 font-semibold truncate max-w-[280px] sm:max-w-md">{formattedTitle}</span>
          </div>
        </div>

        {/* Hero Banner Section */}
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#003831] via-[#025951] to-[#037166] text-white p-6 sm:p-10 lg:p-12 shadow-2xl border border-white/10">
            {/* Background Glows */}
            <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#04a99d]/20 blur-3xl pointer-events-none" />
            <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-[#FF4900]/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 xl:col-span-8 space-y-5 text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-[#6ee7b7]">
                  <Sparkles className="w-4 h-4 text-[#34d399]" />
                  <span>Doorstep Hub Appliance Service</span>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
                  Looking for <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eead4] to-[#fef08a]">{formattedTitle}</span>?
                </h1>

                <p className="text-white/85 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl font-normal">
                  Doorstep Hub verified expert technicians provide fast on-site repair, genuine spare parts, and a <strong className="text-white font-semibold">30-day service warranty</strong> right at your doorstep. No waiting, no confusion!
                </p>

                {/* Direct Action Buttons in One Row */}
                <div className="pt-2 flex items-center gap-2 sm:gap-2.5 flex-wrap lg:flex-nowrap">
                  <button
                    onClick={() => router.push('/appliance-repairs')}
                    className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white font-semibold text-xs sm:text-sm hover:-translate-y-0.5 transition-all whitespace-nowrap flex-shrink-0"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>Browse All Services</span>
                  </button>
                 
                 
                  <button
                    onClick={() => router.push('/book-appointment')}
                    className="inline-flex items-center justify-center gap-2 px-4 sm:px-4.5 py-3 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF4900] hover:from-[#ff7a1a] hover:to-[#e04000] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#FF4900]/30 hover:shadow-xl hover:-translate-y-0.5 transition-all whitespace-nowrap flex-shrink-0"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Book Instant Appointment</span>
                  </button>

                 

                  <a
                    href={`https://wa.me/918886688666?text=${encodeURIComponent(`Hi, I need doorstep repair service for ${formattedTitle}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold text-xs sm:text-sm hover:-translate-y-0.5 transition-all shadow-md whitespace-nowrap flex-shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Us</span>
                  </a>

        
                </div>

                {/* Quick Trust Pillars */}
                <div className="pt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-white/15">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#34d399] flex-shrink-0" />
                    <span className="text-xs text-white/90 font-medium">Doorstep in 60 Mins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#34d399] flex-shrink-0" />
                    <span className="text-xs text-white/90 font-medium">30-Day Warranty</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCheck className="w-4 h-4 text-[#34d399] flex-shrink-0" />
                    <span className="text-xs text-white/90 font-medium">Verified Experts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400 flex-shrink-0" />
                    <span className="text-xs text-white/90 font-medium">4.8★ Top Rated</span>
                  </div>
                </div>
              </div>

              {/* Right: Quick Booking Card / Visual Showcase */}
              <div className="lg:col-span-5 xl:col-span-4">
                <div className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-5 sm:p-7 shadow-xl text-left space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/15">
                    <div>
                      <p className="text-xs font-semibold text-[#6ee7b7] uppercase tracking-wider">Fast Home Service</p>
                      <h3 className="text-lg font-bold text-white">Instant Service Request</h3>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF6B00] to-[#FF4900] flex items-center justify-center text-white shadow-md">
                      <Zap className="w-5 h-5" />
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                    Skip the hassle of visiting a service center. Tell us your issue, and our nearest verified technician will visit your location.
                  </p>

                  <div className="space-y-2 text-xs sm:text-sm text-white/90">
                    <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="w-6 h-6 rounded-full bg-[#037166] text-white flex items-center justify-center text-xs font-bold">1</span>
                      <span>Select your appliance & problem</span>
                    </div>
                    <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="w-6 h-6 rounded-full bg-[#037166] text-white flex items-center justify-center text-xs font-bold">2</span>
                      <span>Technician arrives at your selected time</span>
                    </div>
                    <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="w-6 h-6 rounded-full bg-[#037166] text-white flex items-center justify-center text-xs font-bold">3</span>
                      <span>Inspect, repair & pay after service completion</span>
                    </div>
                  </div>

                  <button
                    onClick={() => router.push('/book-appointment')}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#04a99d] to-[#037166] hover:from-[#05b8ab] hover:to-[#025951] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>Schedule Booking Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stylish Mobile App Download Banner */}
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0c1a17] via-[#091411] to-[#040e0b] border border-[#037166]/30 text-white p-6 sm:p-10 lg:p-12 shadow-xl">
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-[#037166]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#037166]/20 border border-[#037166]/40 text-xs font-semibold text-[#2dd4bf]">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>DOORSTEP HUB MOBILE APP</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                  Download Doorstep Hub App — <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2dd4bf] to-[#99f6e4]">Bookings Made Effortless</span>
                </h2>

                <p className="text-white/70 text-sm sm:text-base leading-relaxed max-w-2xl">
                  Get 1-click doorstep appliance repairs, real-time live GPS technician tracking, transparent pricing, and instant customer chat support right on your phone.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <a
                    href={playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center w-40 sm:w-44 h-12 sm:h-14 bg-gradient-to-br from-[#037166] to-[#04a99d] rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all overflow-hidden border border-[#037166]/30 p-2"
                    title="Get it on Google Play"
                  >
                    <Image src="/andriod1.png" alt="Google Play" className="h-full w-auto object-contain brightness-0 invert opacity-95"  width={500} height={300} />
                  </a>

                  <a
                    href={appStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center w-40 sm:w-44 h-12 sm:h-14 bg-gradient-to-br from-[#037166] to-[#04a99d] rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all overflow-hidden border border-[#9ecbc3] p-2"
                    title="Download on App Store"
                  >
                    <Image src="/apple2.png" alt="App Store" className="h-full w-auto object-contain brightness-0 invert opacity-95"  width={500} height={300} />
                  </a>

                  <div className="flex items-center gap-2 pl-2">
                    <div className="flex text-amber-400">
                      {'★'.repeat(5)}
                    </div>
                    <span className="text-xs sm:text-sm text-white/80 font-medium">4.8 / 5 Rating</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex justify-center lg:justify-end">
                <div className="w-full max-w-xs rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-md text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#037166] text-white flex items-center justify-center shadow-lg shadow-[#037166]/40">
                    <Download className="w-7 h-7" />
                  </div>
                  <h4 className="text-base font-bold text-white">App-Exclusive Benefits</h4>
                  <ul className="text-xs text-white/70 space-y-2 text-left">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#2dd4bf] flex-shrink-0" />
                      <span>Instant ₹100 Welcome Bonus</span>
                    </li>
                     <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#2dd4bf] flex-shrink-0" />
                      <span>Book Service With ₹99 and pay only ₹175 after service completion </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#2dd4bf] flex-shrink-0" />
                      <span>Real-time tracking of technician</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#2dd4bf] flex-shrink-0" />
                      <span>Easy 1-tap re-booking & warranty claims</span>
                    </li>
                  </ul>
                  <a
                    href={playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block w-full py-2.5 rounded-xl bg-white text-[#003831] font-bold text-xs hover:bg-gray-100 transition-colors"
                  >
                    Download App Now
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Popular Services & Subcategories Horizontal Scroll with Manual Left/Right Chevrons */}
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 mt-12 text-left">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#037166] uppercase tracking-wider">Explore Services</p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">Popular Appliance Repairs at Doorstep</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollSubcategories('left')}
                disabled={!canScrollLeft}
                className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed shadow-sm transition-all hover:border-[#037166]/40"
                aria-label="Previous subcategories"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollSubcategories('right')}
                disabled={!canScrollRight}
                className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed shadow-sm transition-all hover:border-[#037166]/40"
                aria-label="Next subcategories"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => router.push('/appliance-repairs')}
                className="hidden sm:inline-flex text-sm font-bold text-[#037166] hover:text-[#04a99d] items-center gap-1 transition-colors ml-2"
              >
                <span>View All Categories</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={subcatScrollRef}
            onScroll={checkSubcatScroll}
            className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto scroll-smooth pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {dynamicApplianceSubcategories.map((srv, idx) => (
              <div
                key={srv._id || idx}
                className="flex-shrink-0 w-[185px] sm:w-[195px] lg:w-[calc((100%-5*16px)/6)] group relative rounded-2xl bg-white border border-gray-200/80 p-3.5 sm:p-4 hover:shadow-xl hover:border-[#037166]/40 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-1.5 mb-2.5">
                    <span className="text-2xl p-1.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center min-w-[36px] min-h-[36px]">
                      {srv.icon}
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#037166]/10 text-[#037166] whitespace-nowrap">
                      {srv.badge}
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-[#037166] transition-colors line-clamp-2 min-h-[34px]">
                    {srv.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-gray-500 mt-1 leading-snug line-clamp-2 font-normal">
                    {srv.subtitle}
                  </p>
                </div>

                <div className="pt-2.5 mt-3 border-t border-gray-100 flex items-center justify-between gap-1">
                  <span className="text-[10px] font-semibold text-gray-400 truncate">In 60 Mins</span>
                  <button
                    type="button"
                    onClick={() => router.push(srv.href || '/appliance-repairs')}
                    className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-md bg-[#037166] hover:bg-[#025951] text-white text-[11px] font-bold shadow-sm transition-colors whitespace-nowrap flex-shrink-0"
                  >
                    <span>Book Now</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Why Choose Doorstep Hub */}
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 mt-12 text-left">
          <div className="rounded-2xl bg-white border border-gray-200/80 p-6 sm:p-8">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 text-center mb-6">
              Why Customers Trust Doorstep Hub
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="space-y-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#EBF7F6] text-[#037166] flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-gray-800">30-Day Warranty</h4>
                <p className="text-xs text-gray-500">Free re-check guarantee on every completed repair</p>
              </div>
              <div className="space-y-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#EBF7F6] text-[#037166] flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-gray-800">Verified Technicians</h4>
                <p className="text-xs text-gray-500">100% background-checked & certified professionals</p>
              </div>
              <div className="space-y-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#EBF7F6] text-[#037166] flex items-center justify-center">
                  <Clock className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-gray-800">60-Minute Response</h4>
                <p className="text-xs text-gray-500">Quick arrival with genuine replacement parts</p>
              </div>
              <div className="space-y-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#EBF7F6] text-[#037166] flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-gray-800">Upfront Estimates</h4>
                <p className="text-xs text-gray-500">No hidden surprises, fixed transparent rate card</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Generate Schema.org JSON-LD for Local SEO
  const schemaData = centerData ? {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": centerData.business_name || `${centerData.firstName} ${centerData.lastName}`,
    "image": (centerData.image || centerData.logo)
      ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${centerData.image || centerData.logo}`.replace(/([^:]\/)\/+/g, "$1")
      : "https://doorstephub.com/d-hub-logo.png",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": centerData.cityName || centerData.city || "",
      "addressRegion": centerData.stateName || centerData.state || "",
      "addressCountry": "India",
      "streetAddress": centerData.address
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": centerData.lattitude || centerData.latitude,
      "longitude": centerData.longitude || centerData.longitude
    },
    "url": centerData?.slug ? `https://doorstephub.com/service-list/${centerData.slug}` : 'https://doorstephub.com',
    "telephone": centerData.phone || "+918886688666",
    "areaServed": centerData.cityName || centerData.city || "",
    "serviceType": centerData.speciality || "Appliance Repair Services",
    "aggregateRating": (centerData.avgRating && (centerData.totalRatings || centerData.reviews?.length)) ? {
      "@type": "AggregateRating",
      "ratingValue": centerData.avgRating,
      "reviewCount": centerData.totalRatings || centerData.reviews.length
    } : undefined
  } : null;

  return (
    <div
      className="appliance-detail-page min-h-screen pt-24 pb-28 lg:pb-20 bg-gray-50/30"
    >
      {schemaData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
        />
      )}
      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => onBack ? onBack() : router.back()}
          className="inline-flex items-center gap-2 px-4 py-2 mb-4 sm:mb-8 rounded-full bg-white border border-black text-gray-700 hover:bg-gray-50 hover:text-[#037166] transition-all text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Corporate Hero Section */}
        <div
          className="relative mb-6 sm:mb-8"
        >
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_10px_35px_-10px_rgba(3,113,102,0.12)] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">

              {/* LEFT: STOREFRONT BANNER SHOWCASE */}
              <div className="lg:col-span-5 relative min-h-[210px] sm:min-h-[250px] lg:min-h-full bg-slate-900 overflow-hidden flex items-center justify-center">
                {bannerImage ? (
                  <>
                    {/* Ambient blurred backdrop eliminates side whitespace while keeping full banner uncropped */}
                    <Image
                      src={bannerImage}
                      alt=""
                      fill
                      quality={20}
                      sizes="120px"
                      aria-hidden="true"
                      className="object-cover scale-110 blur-xl opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-900/20 to-slate-950/30" />
                    <div className="relative w-full h-full min-h-[210px] sm:min-h-[250px] p-3 sm:p-4 flex items-center justify-center">
                      <Image
                        src={bannerImage}
                        alt={center.business_name || 'Service Center Banner'}
                        fill
                        priority
                        fetchPriority="high"
                        quality={80}
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-contain p-2 sm:p-3 drop-shadow-lg"
                      />
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#024d45] to-[#037166] flex items-center justify-center">
                    <Sparkles className="w-12 h-12 text-white/25" />
                  </div>
                )}

                <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-sm">
                  <VerifiedIcon className="w-3.5 h-3.5 text-[#037166]" />
                  <span className="text-[11px] font-bold text-slate-800 tracking-wide uppercase">Verified Partner</span>
                </div>
              </div>

              {/* RIGHT: CORPORATE IDENTITY, DETAILS, HOURS & ACTIONS */}
              <div className="lg:col-span-7 p-4 sm:p-6 flex flex-col justify-between gap-4">

                {/* Top Identity Header */}
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-white flex items-center justify-center shrink-0 p-1">
                    {(center.logo || center.image) ? (
                      <Image
                        src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${(center.logo || center.image).startsWith('/') ? (center.logo || center.image).slice(1) : (center.logo || center.image)}`}
                        alt={`${businessName} Logo`}
                        className="w-full h-full object-contain bg-white"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1667503779301-3120a323859a?auto=format&fit=crop&q=80';
                        }}
                        width={500}
                        height={300}
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-50 flex items-center justify-center">
                        <Store className="w-7 h-7 text-[#037166]/30" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                        {(center.avgRating || center.rating)?.toFixed(1) || '4.5'}
                        <span className="text-emerald-700/75 font-medium">({center.totalRatings || center.reviews?.length || 0})</span>
                      </span>

                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#037166]/8 border border-[#037166]/15 text-[#037166] text-[11px] font-semibold">
                        <Clock className="w-3 h-3" />
                        Express Service
                      </span>

                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold">
                        24/7 Online Booking
                      </span>
                    </div>

                    <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
                      {center.title || center.business_name || `${center.firstName || ''} ${center.lastName || ''}`}
                    </h1>

                    {center.description && (
                      <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed line-clamp-2">
                        {center.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Middle Grid: Location & Stats + Working Hours */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 pt-3.5 border-t border-slate-100 items-stretch">
                  <div className="sm:col-span-7 flex flex-col justify-center gap-2.5">
                    <div className="flex items-start gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#037166]/10 flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#037166]" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Service Location</span>
                        <span className="text-slate-700 text-xs sm:text-sm font-medium line-clamp-2">
                          {center.address}
                        </span>
                        {((Array.isArray(center.serviceLocations) && center.serviceLocations.length > 0) || (Array.isArray(center.pincodes) && center.pincodes.length > 0)) && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {Array.isArray(center.serviceLocations) && center.serviceLocations.map((loc, idx) => (
                              <span
                                key={`loc-${idx}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#037166]/10 text-[#037166] border border-[#037166]/20"
                              >
                                {[loc.cityName || loc.city, loc.pincode].filter(Boolean).join(' - ') || loc.address}
                              </span>
                            ))}
                            {(!center.serviceLocations || center.serviceLocations.length === 0) &&
                              Array.isArray(center.pincodes) &&
                              center.pincodes.map((pin, idx) => (
                                <span
                                  key={`pin-${idx}`}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#037166]/10 text-[#037166] border border-[#037166]/20"
                                >
                                  {pin}
                                </span>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#037166]/10 flex items-center justify-center shrink-0">
                        <CheckCheck className="w-3.5 h-3.5 text-[#037166]" />
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Track Record</span>
                        <span className="text-slate-800 text-xs sm:text-sm font-bold">
                          {center.totalOrders || 0}+ Verified Jobs Completed
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Working Hours Panel */}
                  <div className="sm:col-span-5 rounded-xl bg-slate-50/90 border border-slate-200/80 p-3 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200/70">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#037166]" />
                        <h3 className="text-xs font-bold text-slate-900">Working Hours</h3>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                        </span>
                        <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">Open</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 font-medium">Mon - Sat</span>
                        <span className="text-slate-900 font-bold text-right">
                          {center.opening_time && center.closing_time
                            ? `${center.opening_time} - ${center.closing_time}`
                            : center.timings || "09:00 AM - 08:00 PM"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 font-medium">Sunday</span>
                        <span className="text-slate-900 font-bold text-right">
                          {center.sunday_opening_time && center.sunday_closing_time
                            ? `${center.sunday_opening_time} - ${center.sunday_closing_time}`
                            : "11:00 AM - 04:00 PM"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={globalSettings?.customerAndroidAppLink || "https://play.google.com/store/apps/details?id=com.doorstephub.customer"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 h-10 sm:h-11 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 shadow-sm transition-all hover:-translate-y-0.5"
                      title="Get it on Google Play"
                    >
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.517.224-.995.61-1.335z" />
                        <path fill="#34A853" d="M17.216 8.577L13.793 12l3.423 3.423 3.868-2.203c.688-.392.688-1.384 0-1.776l-3.868-2.867z" />
                        <path fill="#FBBC05" d="M3.61 22.186L13.793 12l3.423 3.423-12.11 6.898a1.69 1.69 0 0 1-1.496-.135z" />
                        <path fill="#EA4335" d="M17.216 8.577L5.106 1.679a1.69 1.69 0 0 0-1.496.135L13.793 12l3.423-3.423z" />
                      </svg>
                      <div className="flex flex-col leading-none text-left">
                        <span className="text-[9px] uppercase tracking-wider text-slate-300 font-semibold">Get it on</span>
                        <span className="text-xs sm:text-sm font-bold text-white mt-0.5">Google Play</span>
                      </div>
                    </a>

                    <a
                      href={globalSettings?.customerIosAppLink || "https://apps.apple.com/in/app/doorstep-hub/id6475340236"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 h-10 sm:h-11 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 shadow-sm transition-all hover:-translate-y-0.5"
                      title="Download on the App Store"
                    >
                      <svg className="w-5 h-5 shrink-0 fill-current text-white" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                      </svg>
                      <div className="flex flex-col leading-none text-left">
                        <span className="text-[9px] tracking-wide text-slate-300 font-medium">Download on the</span>
                        <span className="text-xs sm:text-sm font-bold text-white mt-0.5">App Store</span>
                      </div>
                    </a>
                  </div>

                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-4 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white text-xs sm:text-sm font-bold transition-all shadow-sm hover:-translate-y-0.5 shrink-0"
                    title="Chat on WhatsApp"
                    aria-label="Chat on WhatsApp"
                  >
                    <Image
                      src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                      alt="WhatsApp"
                      className="w-4 h-4 brightness-0 invert"
                      width={500}
                      height={300}
                    />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* Sticky Tab Navigation */}
        <div className="sticky top-16 sm:top-20 z-40 mb-6 sm:mb-8 bg-[#DEF2EF]/90 backdrop-blur-xl border-y border-[#9ecbc3]/40 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="max-w-[1400px] mx-auto">
            <div className="flex gap-2 overflow-x-auto py-2 scrollbar-hide">
              {(() => {
                const faqs = centerData?.faqs || center?.faqs || [];
                const tabsList = ['Service Rates', 'About', 'Working Images', 'Location', 'Reviews'];
                if (faqs && faqs.length > 0) {
                  tabsList.push('FAQs');
                }
                return tabsList.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`relative px-4 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold capitalize transition-all whitespace-nowrap ${activeTab === tab
                      ? 'bg-[#037166] text-white shadow-md shadow-[#037166]/20'
                      : 'text-gray-600 hover:text-[#037166] hover:bg-[#037166]/10'
                      }`}
                  >
                    {tab}
                  </button>
                ));
              })()}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'Service Rates' && (
            <motion.div
              key="Service Rates"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Section Header + Search Bar */}
              <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
                <div>
                  <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-1">
                    Our Services &amp; Rate Cards
                  </h2>
                  <p className="text-slate-500 text-sm sm:text-base">
                    Browse by category &amp; subcategory and choose transparent doorstep repair packages
                  </p>
                </div>

                <div className="relative w-full sm:w-72 shrink-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={rateSearchQuery}
                    onChange={(e) => setRateSearchQuery(e.target.value)}
                    placeholder="Search rate cards..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#037166] focus:ring-2 focus:ring-[#037166]/15 transition-all"
                  />
                </div>
              </div>

              {/* Mobile & Tablet Category + Subcategory Filters */}
              {categoryTree.length > 0 && (
                <div className="lg:hidden mb-5 space-y-2.5">
                  {/* Categories Row */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    <button
                      onClick={handleSelectAllCategories}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                        selectedCategoryKey === 'all' && selectedSubcategoryId === 'all'
                          ? 'bg-[#037166] text-white border-[#037166] shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#037166]/40'
                      }`}
                    >
                      All Services ({allServices.length || services.length})
                    </button>
                    {categoryTree.map((cat) => (
                      <button
                        key={cat.key}
                        onClick={() => handleSelectCategory(cat.key)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                          selectedCategoryKey === cat.key && selectedSubcategoryId === 'all'
                            ? 'bg-[#037166] text-white border-[#037166] shadow-sm'
                            : selectedCategoryKey === cat.key
                            ? 'bg-[#037166]/10 text-[#037166] border-[#037166]/30'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-[#037166]/40'
                        }`}
                      >
                        {cat.name} ({cat.count})
                      </button>
                    ))}
                  </div>

                  {/* Subcategories Row */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {(selectedCategoryKey === 'all'
                      ? categoryTree.flatMap((c) => c.subcategories)
                      : categoryTree.find((c) => c.key === selectedCategoryKey)?.subcategories || []
                    ).map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => handleSelectSubcategory(sub.categoryKey, sub.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap border transition-all ${
                          String(selectedSubcategoryId) === String(sub.id)
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {sub.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Desktop 2-Column Layout: Left Sidebar (Categories & Subcategories) + Right List View */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-8">

                {/* Left Sidebar Menu (Desktop) */}
                {categoryTree.length > 0 && (
                  <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-36 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#037166]" />
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                          Categories &amp; Subcategories
                        </h3>
                      </div>
                    </div>

                    <div className="p-2.5 space-y-2 max-h-[70vh] overflow-y-auto">
                      {/* All Services Button */}
                      <button
                        onClick={handleSelectAllCategories}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                          selectedCategoryKey === 'all' && selectedSubcategoryId === 'all'
                            ? 'bg-[#037166] text-white shadow-sm'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span>All Services</span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            selectedCategoryKey === 'all' && selectedSubcategoryId === 'all'
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {allServices.length || services.length}
                        </span>
                      </button>

                      {/* Category Groups with Nested Subcategories */}
                      {categoryTree.map((cat) => {
                        const isCatSelected = selectedCategoryKey === cat.key;
                        const isCatOnlySelected = isCatSelected && selectedSubcategoryId === 'all';
                        return (
                          <div
                            key={cat.key}
                            className={`rounded-xl border overflow-hidden transition-all ${
                              isCatSelected
                                ? 'border-[#037166]/40 shadow-xs'
                                : 'border-slate-200/80 bg-white'
                            }`}
                          >
                            {/* Parent Category Header (Distinct Highlight) */}
                            <button
                              onClick={() => handleSelectCategory(cat.key)}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-extrabold text-left transition-all ${
                                isCatOnlySelected
                                  ? 'bg-[#037166] text-white'
                                  : isCatSelected
                                  ? 'bg-[#037166]/15 text-[#037166]'
                                  : 'bg-slate-100/85 text-slate-900 hover:bg-slate-200/70'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                    isCatOnlySelected ? 'bg-white' : 'bg-[#037166]'
                                  }`}
                                />
                                <span className="truncate uppercase tracking-wide text-[11px]">{cat.name}</span>
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                                  isCatOnlySelected
                                    ? 'bg-white/20 text-white'
                                    : isCatSelected
                                    ? 'bg-[#037166]/20 text-[#037166]'
                                    : 'bg-white text-slate-700 border border-slate-200/80'
                                }`}
                              >
                                {cat.count}
                              </span>
                            </button>

                            {/* Nested Subcategories (Indented Tree Items) */}
                            <div className="p-2 space-y-1 bg-white">
                              <div className="pl-2 ml-1 border-l-2 border-slate-200/80 space-y-0.5">
                                {cat.subcategories.map((sub) => {
                                  const isSubActive = String(selectedSubcategoryId) === String(sub.id);
                                  return (
                                    <button
                                      key={sub.id}
                                      onClick={() => handleSelectSubcategory(cat.key, sub.id)}
                                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-left transition-all ${
                                        isSubActive
                                          ? 'bg-[#037166]/12 text-[#037166] font-bold ring-1 ring-[#037166]/30'
                                          : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900'
                                      }`}
                                    >
                                      <span className="truncate flex items-center gap-1.5">
                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSubActive ? 'bg-[#037166]' : 'bg-slate-300'}`} />
                                        <span className="truncate">{sub.name}</span>
                                      </span>
                                      {sub.count > 0 && (
                                        <span
                                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                                            isSubActive
                                              ? 'bg-[#037166] text-white'
                                              : 'bg-slate-100 text-slate-500'
                                          }`}
                                        >
                                          {sub.count}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </aside>
                )}

                {/* Right Main Content: 2-Column List View for Rate Cards */}
                <div className={categoryTree.length > 0 ? 'lg:col-span-9 min-h-[360px]' : 'lg:col-span-12 min-h-[360px]'}>
                  {loadingServices ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Array.from({ length: 4 }).map((_, i) => <ShimmerServiceCard key={i} />)}
                    </div>
                  ) : displayedServices && displayedServices.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {displayedServices.map((service, index) => {
                      const isSelected = selectedPackages.includes(service.id);
                      return (
                        <motion.div
                          key={service.id || index}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(index * 0.03, 0.25) }}
                          onClick={() => handleSelectPackage(service.id)}
                          className={`group relative bg-white border rounded-2xl p-3.5 cursor-pointer transition-all duration-200 hover:shadow-md flex flex-col justify-between gap-3 ${
                            isSelected
                              ? 'border-[#037166] ring-2 ring-[#037166]/20 shadow-sm bg-[#037166]/[0.015]'
                              : 'border-slate-200/90 hover:border-[#037166]/45'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row gap-3.5 items-start">
                            {/* Left: Service Thumbnail */}
                            <div className="relative w-full sm:w-28 md:w-32 h-40 sm:h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                              <Image
                                src={resolveServiceImageUrl(service.image, service.name, service.subcategoryName)}
                                alt={service.name || 'Service Rate Card'}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = getServiceFallbackImage(service.name, service.subcategoryName);
                                }}
                                width={500}
                                height={300}
                              />

                              {isSelected && (
                                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-sm flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" />
                                  <span className="text-[10px] font-bold uppercase tracking-wider">Selected</span>
                                </div>
                              )}

                              {service.rating && (
                                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-white/95 shadow-sm border border-slate-100 flex items-center gap-1 backdrop-blur-sm">
                                  <Star className="w-3 h-3 fill-[#037166] text-[#037166]" />
                                  <span className="text-slate-900 font-bold text-[11px]">{service.rating}</span>
                                </div>
                              )}
                            </div>

                            {/* Middle: Service Details */}
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {service.subcategoryName && (
                                  <span className="inline-flex px-2 py-0.5 rounded-md bg-[#037166]/10 border border-[#037166]/20 text-[#037166] text-[10px] font-bold uppercase tracking-wide max-w-full truncate">
                                    {service.subcategoryName}
                                  </span>
                                )}
                                {service.totalOrders > 0 && (
                                  <span className="inline-flex items-center gap-1 text-slate-500 text-[11px] font-medium">
                                    <CheckCheck className="w-3 h-3 text-[#037166]" />
                                    {service.totalOrders} orders
                                  </span>
                                )}
                              </div>

                              <h4 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#037166] transition-colors">
                                {service.name}
                              </h4>

                              {service.description && (
                                <div
                                  className="text-slate-600 text-xs font-normal line-clamp-2 leading-relaxed"
                                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(service.description) }}
                                />
                              )}
                            </div>
                          </div>

                          {/* Bottom Bar: Price & Choose Service CTA */}
                          <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
                            <div>
                              <p className="text-slate-400 text-[10px] font-medium leading-tight">Starting from</p>
                              <div className="flex items-baseline gap-1">
                                <span className="text-lg sm:text-xl font-extrabold text-[#037166] leading-none">
                                  ₹{service.price}
                                </span>
                                {service.priceUnit && (
                                  <span className="text-slate-400 text-xs">/{service.priceUnit}</span>
                                )}
                              </div>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddToCart(service);
                              }}
                              className={`px-3.5 py-2 rounded-xl font-bold text-xs whitespace-nowrap transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 ${
                                isSelected
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  : 'bg-[#037166] hover:bg-[#025951] text-white'
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  <span>Selected</span>
                                </>
                              ) : (
                                <>
                                  <span>Choose Service</span>
                                  <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                                </>
                              )}
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-12 px-4">
                      <p className="text-slate-600 text-base font-medium mb-3">
                        No rate cards match this filter.
                      </p>
                      {(selectedCategoryKey !== 'all' || selectedSubcategoryId !== 'all' || rateSearchQuery) && (
                        <button
                          onClick={() => {
                            setRateSearchQuery('');
                            handleSelectAllCategories();
                          }}
                          className="px-4 py-2 rounded-xl bg-[#037166] text-white text-xs font-bold hover:bg-[#025951] transition-colors"
                        >
                          Show All Services
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              {displayedServices && displayedServices.length > 0 && (
                <div className="flex justify-center sm:justify-start gap-4 w-full mb-8">
                  <button
                    onClick={handleContinueBooking}
                    disabled={loading || selectedPackages.length === 0}
                    className="w-full sm:w-auto px-8 py-3 rounded-full bg-gray-900 text-white font-bold hover:shadow-xl transition-all text-center flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : `Continue Booking (${selectedPackages.length})`}
                    {!loading && <ArrowLeft className="w-4 h-4 rotate-180" />}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'About' && (
            <motion.div
              key="About"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">About {center.business_name}</h2>
              <div className="bg-white border border-gray-100 rounded-2xl p-8 mb-8 shadow-sm">
                <div
                  className="text-gray-600 text-lg leading-relaxed whitespace-break-spaces [&_a]:text-[#037166] [&_a]:underline"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(aboutBio || '', {
                      ADD_ATTR: ['target', 'rel'],
                    })
                  }}
                />
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:border-[#037166]/30 transition-all shadow-sm">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 rounded-full bg-[#037166]/10 flex items-center justify-center">
                      <Users className="w-6 h-6 text-[#037166]" />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Expert Technicians</h4>
                  </div>
                  <p className="text-gray-500 font-medium">Verified professionals with years of experience</p>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:border-[#037166]/30 transition-all shadow-sm">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 rounded-full bg-[#037166]/10 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-[#037166]" />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900 leading-tight">Service Warranty</h4>
                  </div>
                  <p className="text-gray-500 font-medium">All repairs backed by our guarantee</p>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:border-[#037166]/30 transition-all shadow-sm">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 rounded-full bg-[#037166]/10 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-[#037166]" />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Same-Day Service</h4>
                  </div>
                  <p className="text-gray-500 font-medium">Fast turnaround for urgent repairs</p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Working Images' && (
            <motion.div
              key="Working Images"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Our Work</h2>
              <p className="text-gray-500 mb-8">See examples of our repair and service projects</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {portfolioImages.length > 0 ? (
                  portfolioImages.map((image, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.03 }}
                      onClick={() => setLightboxIndex(index)}
                      className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer border border-gray-100 shadow-sm"
                    >
                      <Image src={image} alt={`${businessName} Work ${index + 1}`} className="w-full h-full object-cover"  width={500} height={300} />
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-12 text-gray-400">
                    No working images available
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'Location' && (
            <motion.div
              key="Location"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Our Location</h2>
              <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-lg mb-12">
                <div className="relative h-[500px] bg-gray-50">
                  {isMapsLoaded && locationData ? (
                    <GoogleMap
                      mapContainerStyle={MAP_CONTAINER_STYLE}
                      center={{ lat: parseFloat(locationData.latitude), lng: parseFloat(locationData.longitude) }}
                      zoom={15}
                      options={MAP_OPTIONS}
                    >
                      <Marker position={{ lat: parseFloat(locationData.latitude), lng: parseFloat(locationData.longitude) }} icon={CENTER_LOGO} />
                      {location && <Marker position={{ lat: location.lat, lng: location.lng }} icon={GREEN_DOT} />}
                    </GoogleMap>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Loader2 className="w-10 h-10 animate-spin" />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Reviews' && (
            <motion.div
              key="Reviews"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Customer Reviews</h2>
              <div className="space-y-4">
                {reviews.slice(0, reviewsToShow).map((review, i) => (
                  <div key={i} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600">
                        {review.name?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-bold text-gray-900">{review.name}</h5>
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, j) => (
                              <Star key={j} className={`w-4 h-4 ${j < Math.floor(review.rating) ? 'fill-[#037166] text-[#037166]' : 'text-gray-200'}`} />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm font-medium">{review.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'FAQs' && (
            <motion.div
              key="FAQs"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Frequently Asked Questions</h2>
              {(() => {
                const faqs = centerData?.faqs || center?.faqs || [];
                return faqs.length > 0 ? (
                  <div className="space-y-4">
                    {faqs.map((faq, index) => (
                      <div
                        key={index}
                        className={`border rounded-2xl overflow-hidden transition-all duration-300 ${faqActiveIndex === index
                            ? 'bg-white border-[#037166]/50 shadow-md shadow-[#037166]/5'
                            : 'bg-white border-gray-150 hover:border-[#cbd5e1]'
                          }`}
                      >
                        <button
                          onClick={() => setFaqActiveIndex(faqActiveIndex === index ? null : index)}
                          className="w-full px-6 py-5 flex items-center justify-between text-left gap-4"
                        >
                          <span className="text-lg font-medium text-gray-900">
                            {faq.question || faq.title}
                          </span>
                          <span className="text-[#037166] flex-shrink-0">
                            <svg
                              className={`w-5 h-5 transition-transform duration-300 ${faqActiveIndex === index ? 'rotate-180' : ''
                                }`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </span>
                        </button>
                        <AnimatePresence initial={false}>
                          {faqActiveIndex === index && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <div className="px-6 pb-6 text-gray-600 leading-relaxed border-t border-[#f1f5f9] pt-4">
                                {faq.answer || faq.description}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-gray-400">No FAQs available yet</div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── RESPONSIVE ADSENSE UNIT (only on populated store pages) ── */}
        {centerData && services.length > 0 && (
          <div className="my-8">
            <AdSenseUnit slotId={ADSENSE_CONFIG.slots.categoryFeed} />
          </div>
        )}
      </div>

      <AnimatePresence>
        {showAddonsPopup && addonsData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowAddonsPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Add Related Services</h2>
                <button onClick={() => setShowAddonsPopup(false)} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-4 mb-8">
                {addonsData.addons.map((addon) => (
                  <div
                    key={addon._id}
                    onClick={() => toggleAddonSelection(addon._id)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${selectedAddons.includes(addon._id) ? 'bg-[#037166]/5 border-[#037166]' : 'bg-white border-gray-100'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center ${selectedAddons.includes(addon._id) ? 'bg-[#037166] border-[#037166]' : 'border-gray-200'}`}>
                        {selectedAddons.includes(addon._id) && <Check className="w-4 h-4 text-white" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-gray-900 font-bold">{addon.childServiceName}</h4>
                        <div className="text-gray-500 text-xs" dangerouslySetInnerHTML={{ __html: sanitizeHtml(addon.description) }} />
                        <span className="text-[#037166] font-bold">₹{addon.price.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <button onClick={handleSkipAddons} className="flex-1 py-3 rounded-full bg-gray-50 text-gray-400 font-bold">Skip</button>
                <button onClick={handleContinueWithAddons} className="flex-1 py-3 rounded-full bg-[#037166] text-white font-bold">Add Selected</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedPackages.length > 0 && activeTab === 'Service Rates' && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 z-[60] p-4 bg-white/95 backdrop-blur-xl border-t border-gray-100 shadow-xl"
          >
            <div className="max-w-[1400px] mx-auto space-y-3">
              {(() => {
                const selectedId = selectedPackages[selectedPackages.length - 1];
                const svc = services.find((s) => s.id === selectedId);
                return (
                  <AmcServiceCoverage
                    serviceId={selectedId}
                    categoryId={svc?.categoryId || centerData?.categoryId || centerData?.bookingCategoryId}
                    subcategoryId={
                      svc?.subcategoryId ||
                      (selectedSubcategoryId !== 'all' ? selectedSubcategoryId : null)
                    }
                    compact
                  />
                );
              })()}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-gray-900 font-bold text-lg">{selectedPackages.length} Selected</span>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Total: ₹{services.filter(s => selectedPackages.includes(s.id)).reduce((acc, curr) => acc + curr.price, 0)}</p>
                </div>
                <button onClick={handleContinueBooking} className="px-8 py-3 rounded-full bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-bold transition-all flex items-center gap-2 shadow-lg shadow-[#037166]/20 hover:shadow-[#037166]/35">
                  Continue Booking <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.02) 50%, transparent 100%);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
}
