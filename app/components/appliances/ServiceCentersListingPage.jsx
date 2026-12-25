'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Star, MapPin, ArrowRight, Filter, X, Search, CheckCircle2, Layers, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocation } from '@/hooks/useLocation';
import { fetchCategories, fetchSubcategoriesByCategorySlug } from '@/lib/api';

const ShimmerGrid = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="group">
                <div className="relative h-80 rounded-lg overflow-hidden bg-white border border-slate-200 shadow-sm">
                    <div className="w-full h-36 bg-slate-200 animate-pulse" />
                    <div className="p-5 space-y-3">
                        <div className="h-5 w-3/4 bg-slate-200 rounded animate-pulse" />
                        <div className="h-4 w-1/2 bg-slate-100 rounded animate-pulse" />
                        <div className="h-10 w-full bg-slate-200 rounded-md animate-pulse mt-4" />
                    </div>
                </div>
            </div>
        ))}
    </div>
);

const QUICK_CITIES = [
    { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
    { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
    { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
    { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 },
];

export function ServiceCentersListingPage() {
    const router = useRouter();
    const { location, detectLocation } = useLocation();
    const [stores, setStores] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedRating, setSelectedRating] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedSubcategory, setSelectedSubcategory] = useState('all');
    const [selectedCity, setSelectedCity] = useState('all');
    const [overrideCoords, setOverrideCoords] = useState(null);
    const [verifiedOnly, setVerifiedOnly] = useState(false);
    const [sortBy, setSortBy] = useState('recommended');
    const [apiCategories, setApiCategories] = useState([]);
    const [apiSubcategories, setApiSubcategories] = useState([]);
    const [filterOpen, setFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [serviceSlugs, setServiceSlugs] = useState({
        home: 'appliance-repair-services',
        serviceCenter: 'nearby-service-centers'
    });

    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.title = 'Verified Appliance Service Centers Near You | Doorstep Hub';
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) {
                metaDesc.setAttribute(
                    'content',
                    'Find and book trusted nearby service centers for AC, washing machine, refrigerator, TV, and laptop repairs with transparent pricing on Doorstep Hub.'
                );
            }
        }
    }, []);

    useEffect(() => {
        const fetchSlugs = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/get_slugs_by_serviceId/683daaa8f261c1548bdf7442`);
                const data = await res.json();
                if (data.success && data.data) {
                    setServiceSlugs(prev => ({ ...prev, ...data.data }));
                }
            } catch (error) {
                console.error("Failed to fetch slugs:", error);
            }
        };
        fetchSlugs();
    }, []);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const cats = await fetchCategories(
                    overrideCoords?.lat ?? location?.lat ?? 17.385,
                    overrideCoords?.lng ?? location?.lng ?? 78.4867
                );
                if (Array.isArray(cats)) {
                    setApiCategories(cats);
                }
            } catch {
                // Non-blocking fallback
            }
        };
        loadCategories();
    }, [location?.lat, location?.lng, overrideCoords]);

    useEffect(() => {
        const loadSubcategories = async () => {
            if (selectedCategory === 'all') {
                setApiSubcategories([]);
                return;
            }
            const catObj = apiCategories.find(
                (c) => String(c._id || c.id || c.slug || c.name) === String(selectedCategory)
            );
            const slugOrId = catObj?.slug || catObj?.name || selectedCategory;
            try {
                const subs = await fetchSubcategoriesByCategorySlug(
                    slugOrId,
                    overrideCoords?.lat ?? location?.lat ?? 17.385,
                    overrideCoords?.lng ?? location?.lng ?? 78.4867
                );
                if (Array.isArray(subs)) {
                    setApiSubcategories(subs);
                }
            } catch {
                setApiSubcategories([]);
            }
        };
        loadSubcategories();
    }, [selectedCategory, apiCategories, location?.lat, location?.lng, overrideCoords]);

    useEffect(() => {
        const fetchStores = async () => {
            try {
                setIsLoading(true);
                const activeLat = overrideCoords?.lat ?? location?.lat ?? 17.385;
                const activeLng = overrideCoords?.lng ?? location?.lng ?? 78.4867;

                const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/get_service_center`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        lattitude: activeLat,
                        longitude: activeLng,
                        page: 1,
                        limit: 100
                    }),
                });

                if (!response.ok) throw new Error('Failed to fetch stores');
                const result = await response.json();

                const toImageUrl = (path, fallback) => {
                    if (!path) return fallback;
                    if (typeof path === 'string' && path.startsWith('http')) return path;
                    const clean = String(path).replace(/^\/+/, '');
                    return `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${clean}`;
                };

                if (result.success && result.nearByServiceCenters) {
                    setStores(result.nearByServiceCenters.map(item => ({
                        id: item._id,
                        slug: item.slug,
                        name: item.business_name || `${item.firstName || ''} ${item.lastName || ''}`.trim() || 'Service Center',
                        address: item.address || item.cityName || 'Location not specified',
                        cityName: item.cityName || '',
                        rating: Number(item.rating || item.avgRating || 4.5),
                        totalOrders: Number(item.totalOrders || 0),
                        isVerified: item.isVerified !== false,
                        categoryIds: Array.isArray(item.categoryId) ? item.categoryId.map(String) : (item.categoryId ? [String(item.categoryId)] : []),
                        subcategoryIds: Array.isArray(item.subcategoryId) ? item.subcategoryId.map(String) : (item.subcategoryId ? [String(item.subcategoryId)] : []),
                        serviceLocations: Array.isArray(item.serviceLocations) ? item.serviceLocations : [],
                        pincodes: Array.isArray(item.pincodes) ? item.pincodes : [],
                        categories: Array.isArray(item.categories) ? item.categories : (item.categoryName ? [item.categoryName] : []),
                        subcategories: Array.isArray(item.subcategories) ? item.subcategories : (item.subcategoryName ? [item.subcategoryName] : []),
                        bannerImage: toImageUrl(item.banner_image, ''),
                        logo: toImageUrl(item.logo, 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400'),
                        image: toImageUrl(item.image, 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400'),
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
    }, [location, overrideCoords]);

    const handleRatingSelect = (rating) => {
        setSelectedRating(rating === selectedRating ? null : rating);
    };

    const handleCityQuickSelect = (cityObj) => {
        if (!cityObj) {
            setOverrideCoords(null);
            setSelectedCity('all');
            return;
        }
        setOverrideCoords({ lat: cityObj.lat, lng: cityObj.lng, name: cityObj.name });
        setSelectedCity('all');
    };

    const handleResetFilters = () => {
        setSelectedRating(null);
        setSelectedCategory('all');
        setSelectedSubcategory('all');
        setSelectedCity('all');
        setOverrideCoords(null);
        setVerifiedOnly(false);
        setSortBy('recommended');
        setSearchQuery('');
    };

    const areaOptions = useMemo(() => {
        const set = new Set();
        stores.forEach((s) => {
            if (s.cityName) set.add(s.cityName.trim());
            const firstPart = String(s.address || '').split(',')[0]?.trim();
            if (firstPart && firstPart.length > 2 && firstPart.length < 30 && firstPart !== 'Location not specified') {
                set.add(firstPart);
            }
        });
        return Array.from(set).slice(0, 12);
    }, [stores]);

    const filteredStores = useMemo(() => {
        const selectedCatObj = apiCategories.find(
            (c) => String(c._id || c.id || c.slug || c.name) === String(selectedCategory)
        );
        const catKeyword = (selectedCatObj?.name || '').toLowerCase().replace(/repair|services?/g, '').trim();

        const selectedSubObj = apiSubcategories.find(
            (s) => String(s._id || s.id || s.slug || s.name) === String(selectedSubcategory)
        );
        const subKeyword = (selectedSubObj?.name || '').toLowerCase().replace(/repair|services?/g, '').trim();

        const list = stores.filter((s) => {
            const matchesRating = !selectedRating || s.rating >= selectedRating;
            const matchesVerified = !verifiedOnly || s.isVerified;
            const locText = (s.serviceLocations || [])
                .map((l) => [l.cityName || l.city, l.address, l.pincode].filter(Boolean).join(' '))
                .join(' ');
            const matchesSearch = !searchQuery ||
                s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
                locText.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCity = selectedCity === 'all' ||
                s.cityName.toLowerCase().includes(selectedCity.toLowerCase()) ||
                s.address.toLowerCase().includes(selectedCity.toLowerCase()) ||
                locText.toLowerCase().includes(selectedCity.toLowerCase());

            const searchableText = [
                s.name,
                ...(s.categories || []).map((c) => (typeof c === 'string' ? c : c?.name || '')),
                ...(s.subcategories || []).map((sc) => (typeof sc === 'string' ? sc : sc?.name || '')),
            ].join(' ').toLowerCase();

            const selectedCatId = selectedCatObj?._id ? String(selectedCatObj._id) : String(selectedCategory);
            const matchesCategory = selectedCategory === 'all' ||
                (s.categoryIds || []).includes(selectedCatId) ||
                !catKeyword ||
                searchableText.includes(catKeyword) ||
                catKeyword.split(/\s+/).some((w) => w.length > 2 && searchableText.includes(w));

            const selectedSubId = selectedSubObj?._id ? String(selectedSubObj._id) : String(selectedSubcategory);
            const matchesSubcategory = selectedSubcategory === 'all' ||
                (s.subcategoryIds || []).includes(selectedSubId) ||
                !subKeyword ||
                searchableText.includes(subKeyword) ||
                subKeyword.split(/\s+/).some((w) => w.length > 2 && searchableText.includes(w));

            return matchesRating && matchesVerified && matchesSearch && matchesCity && matchesCategory && matchesSubcategory;
        });

        if (sortBy === 'rating') {
            return [...list].sort((a, b) => b.rating - a.rating);
        }
        if (sortBy === 'orders') {
            return [...list].sort((a, b) => b.totalOrders - a.totalOrders);
        }
        return list;
    }, [stores, selectedRating, verifiedOnly, searchQuery, selectedCity, selectedCategory, selectedSubcategory, apiCategories, apiSubcategories, sortBy]);

    const activeFilterCount =
        (selectedRating ? 1 : 0) +
        (selectedCategory !== 'all' ? 1 : 0) +
        (selectedSubcategory !== 'all' ? 1 : 0) +
        (selectedCity !== 'all' ? 1 : 0) +
        (overrideCoords ? 1 : 0) +
        (verifiedOnly ? 1 : 0) +
        (sortBy !== 'recommended' ? 1 : 0);

    const renderFilterControls = (isMobile = false) => (
        <div className="space-y-5">
            {/* City Switcher */}
            <div>
                <h6 className="flex items-center gap-1.5 mb-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-[#037166]" />
                    City
                </h6>
                <div className="flex flex-wrap gap-1.5">
                    <button
                        onClick={() => handleCityQuickSelect(null)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            !overrideCoords
                                ? 'bg-[#037166] text-white border-[#037166]'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-[#037166]/50'
                        }`}
                    >
                        Near Me
                    </button>
                    {QUICK_CITIES.map((c) => {
                        const active = overrideCoords?.name === c.name;
                        return (
                            <button
                                key={c.name}
                                onClick={() => handleCityQuickSelect(c)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                    active
                                        ? 'bg-[#037166] text-white border-[#037166]'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#037166]/50'
                                }`}
                            >
                                {c.name}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Area / Locality Filter */}
            {areaOptions.length > 0 && (
                <div>
                    <h6 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        Area / Locality
                    </h6>
                    <select
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#037166]"
                    >
                        <option value="all">All Areas</option>
                        {areaOptions.map((area) => (
                            <option key={area} value={area}>{area}</option>
                        ))}
                    </select>
                </div>
            )}

            {/* Category Filter */}
            {apiCategories.length > 0 && (
                <div>
                    <h6 className="flex items-center gap-1.5 mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        <Layers className="w-3.5 h-3.5 text-[#037166]" />
                        Category
                    </h6>
                    <select
                        value={selectedCategory}
                        onChange={(e) => {
                            setSelectedCategory(e.target.value);
                            setSelectedSubcategory('all');
                        }}
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#037166]"
                    >
                        <option value="all">All Categories</option>
                        {apiCategories.map((cat) => {
                            const val = cat._id || cat.id || cat.slug || cat.name;
                            return (
                                <option key={val} value={val}>{cat.name}</option>
                            );
                        })}
                    </select>
                </div>
            )}

            {/* Subcategory Filter */}
            {selectedCategory !== 'all' && apiSubcategories.length > 0 && (
                <div>
                    <h6 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        Subcategory
                    </h6>
                    <select
                        value={selectedSubcategory}
                        onChange={(e) => setSelectedSubcategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#037166]"
                    >
                        <option value="all">All Subcategories</option>
                        {apiSubcategories.map((sub) => {
                            const val = sub._id || sub.id || sub.slug || sub.name;
                            return (
                                <option key={val} value={val}>{sub.name}</option>
                            );
                        })}
                    </select>
                </div>
            )}

            {/* Sort By */}
            <div>
                <h6 className="flex items-center gap-1.5 mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#037166]" />
                    Sort By
                </h6>
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#037166]"
                >
                    <option value="recommended">Recommended</option>
                    <option value="rating">Highest Rated</option>
                    <option value="orders">Most Jobs Completed</option>
                </select>
            </div>

            {/* Verified Partner Toggle */}
            <div>
                <button
                    onClick={() => setVerifiedOnly((prev) => !prev)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md border text-xs font-bold transition-all ${
                        verifiedOnly
                            ? 'bg-[#037166]/10 border-[#037166] text-[#037166]'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-[#037166]/40'
                    }`}
                >
                    <span className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        Verified Partners Only
                    </span>
                    <CheckCircle2 className={`w-4 h-4 ${verifiedOnly ? 'text-[#037166]' : 'text-slate-300'}`} />
                </button>
            </div>

            {/* Minimum Rating */}
            <div>
                <h6 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">Minimum Rating</h6>
                <div className="grid grid-cols-2 gap-2">
                    {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                        <button
                            key={rating}
                            onClick={() => {
                                handleRatingSelect(rating);
                                if (isMobile) setFilterOpen(false);
                            }}
                            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-bold transition-all ${
                                selectedRating === rating
                                    ? 'bg-[#037166] text-white shadow-xs'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#037166]/50'
                            }`}
                        >
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>{rating}+</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Reset Button */}
            <button
                onClick={() => {
                    handleResetFilters();
                    if (isMobile) setFilterOpen(false);
                }}
                className="w-full px-4 py-2.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-all text-xs font-bold text-slate-700"
            >
                Reset All Filters
            </button>
        </div>
    );

    const handleStoreClick = (storeId) => {
        const store = stores.find(s => s.id === storeId);
        router.push(`/service-list/${store?.slug || storeId}`);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-[#0a0a0a] text-white"
        >
            {/* Header */}
            <section className="bg-gradient-to-r from-[#025a51] via-[#037166] to-[#04a99d] text-white py-12">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-8">
                    <button
                        onClick={() => router.push(`/${serviceSlugs.home}`)}
                        className="inline-flex items-center gap-2 mb-6 px-4 py-2 mt-12 rounded-md bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                    </button>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex flex-col">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold !text-white">
            Verified Home Appliance Service Centers Near You
        </h1>

        <p className="!text-white/90 mt-2 max-w-2xl text-sm sm:text-base leading-relaxed">
            Find and book trusted nearby service centers for AC, washing machine, refrigerator, TV, and laptop repairs. Compare ratings, transparent pricing, and fast doorstep service.
        </p>
    </div>
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                            <input
                                type="text"
                                placeholder="Search by name or location..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/10 border border-white/20 rounded-md py-3 pl-10 pr-4 text-white placeholder:text-white/50 focus:outline-none focus:border-white/40 transition-all font-medium"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Grid Content */}
            <section className="max-w-[1400px] mx-auto px-6 lg:px-8 py-12">
                <div className="flex gap-8">
                    {/* Sidebar Filter - Desktop */}
                    <motion.aside
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="hidden lg:block w-80 flex-shrink-0"
                    >
                        <div className="p-5 rounded-lg bg-white border border-slate-200 sticky top-24 shadow-sm">
                            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
                                <h4 className="text-base font-extrabold flex items-center gap-2 text-slate-900">
                                    <Filter className="w-4 h-4 text-[#037166]" />
                                    Filters
                                </h4>
                                {activeFilterCount > 0 && (
                                    <span className="px-2 py-0.5 rounded-md bg-[#037166]/10 text-[#037166] text-xs font-bold">
                                        {activeFilterCount} active
                                    </span>
                                )}
                            </div>
                            {renderFilterControls(false)}
                        </div>
                    </motion.aside>

                    {/* Mobile Filter Button */}
                    <button
                        onClick={() => setFilterOpen(true)}
                        className="lg:hidden fixed bottom-6 right-6 z-50 px-5 py-3 rounded-md bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-bold shadow-2xl flex items-center gap-2 text-sm"
                    >
                        <Filter className="w-4 h-4" />
                        Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </button>

                    {/* Main Content */}
                    <div className="flex-1 min-w-0">
                        {!isLoading && (location || overrideCoords) && (
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-white/10">
                                <p className="text-sm font-medium text-white/80">
                                    Showing <span className="font-bold text-white">{filteredStores.length}</span> service centers
                                    {overrideCoords?.name ? ` in ${overrideCoords.name}` : ''}
                                </p>
                                {activeFilterCount > 0 && (
                                    <button
                                        onClick={handleResetFilters}
                                        className="text-xs font-bold text-[#04a99d] hover:underline"
                                    >
                                        Clear all filters
                                    </button>
                                )}
                            </div>
                        )}

                        {!location && !overrideCoords && !isLoading ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-gradient-to-br from-[#1a1a1a] to-[#0f1614] rounded-[2.5rem] border border-white/10 backdrop-blur-sm shadow-2xl">
                                <div className="p-6 rounded-md bg-white/5 mb-6">
                                    <MapPin className="h-12 w-12 text-[#04a99d] animate-pulse" />
                                </div>
                                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Location Required</h2>
                                <p className="text-white/60 text-center max-w-md mb-8 px-6 leading-relaxed">
                                    To find the best service centers near you, we need to know your current location or select a city from the filters.
                                </p>
                                <motion.button
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => detectLocation()}
                                    className="px-10 py-4 rounded-lg bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-bold shadow-[0_0_30px_rgba(3,113,102,0.3)] hover:shadow-[0_0_40px_rgba(3,113,102,0.5)] transition-all"
                                >
                                    Detect My Location
                                </motion.button>
                            </div>
                        ) : isLoading ? (
                            <>
                                <ShimmerGrid />
                            </>
                        ) : filteredStores.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredStores.map((store, index) => (
                                        <motion.div
                                            key={store.id || index}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: Math.min(index * 0.04, 0.25) }}
                                            whileHover={{ y: -6 }}
                                            onClick={() => handleStoreClick(store.id)}
                                            className="group cursor-pointer"
                                        >
                                            <div className="rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 bg-white border border-slate-200 h-full flex flex-col">
                                                <div className="relative h-36 sm:h-40 overflow-hidden bg-[#eaf5f2]">
                                                    <Image
                                                        src={store.bannerImage || store.logo || store.image}
                                                        alt={`${store.name} logo`}
                                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                        onError={(e) => {
                                                            e.currentTarget.src = store.logo || store.image || 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400';
                                                        }}
                                                     width={500} height={300} />
                                                    {/* Rating Badge - Bottom Left Flush */}
                                                    <div className="absolute bottom-0 left-0 z-20">
                                                        <div className="flex items-center gap-1 px-3 py-1.5 rounded-tr-xl bg-black/70 backdrop-blur-md border-t border-r border-white/10">
                                                            <Star className="w-3.5 h-3.5 fill-[#04a99d] text-[#04a99d]" />
                                                            <span className="text-white text-xs font-bold">{store.rating.toFixed(1)}</span>
                                                        </div>
                                                    </div>
                                                    {store.isVerified && (
                                                        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-white/95 text-[#037166] text-[10px] font-bold flex items-center gap-1 shadow-xs">
                                                            <ShieldCheck className="w-3 h-3" />
                                                            Verified
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="p-4 sm:p-5 flex flex-col flex-1">
                                                    <h4 className="text-base sm:text-lg font-extrabold text-slate-900 mb-1.5 group-hover:text-[#037166] transition-colors line-clamp-1">
                                                        {store.name}
                                                    </h4>
                                                    <p className="text-slate-500 text-xs sm:text-sm mb-3 flex items-start gap-1.5 line-clamp-2">
                                                        <MapPin className="w-3.5 h-3.5 text-[#037166] shrink-0 mt-0.5" />
                                                        <span>{store.address}</span>
                                                    </p>
                                                    <button className="w-full mt-auto px-4 py-2.5 rounded-md bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-bold hover:shadow-lg hover:shadow-[#037166]/30 transition-all flex items-center justify-center gap-2 text-xs sm:text-sm">
                                                        View Center &amp; Rates
                                                        <ArrowRight className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white/5 rounded-lg border border-white/10">
                                <p className="text-white/80 text-base font-medium mb-3">No service centers match your selected filters.</p>
                                <button
                                    onClick={handleResetFilters}
                                    className="px-4 py-2 rounded-md bg-[#037166] text-white text-xs font-bold hover:bg-[#04a99d] transition-colors"
                                >
                                    Reset Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Filter Panel */}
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
                                className="fixed bottom-0 left-0 right-0 z-50 max-h-[85vh] overflow-y-auto bg-white rounded-t-3xl border-t border-slate-200 p-6 lg:hidden"
                            >
                                <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
                                    <h4 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                                        <Filter className="w-5 h-5 text-[#037166]" />
                                        Filters
                                    </h4>
                                    <button
                                        onClick={() => setFilterOpen(false)}
                                        className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                                    >
                                        <X className="w-5 h-5 text-slate-700" />
                                    </button>
                                </div>

                                {renderFilterControls(true)}

                                <button
                                    onClick={() => setFilterOpen(false)}
                                    className="w-full mt-5 px-4 py-3 rounded-md bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-bold text-sm"
                                >
                                    Show {filteredStores.length} Results
                                </button>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </section>
        </motion.div>
    );
}

