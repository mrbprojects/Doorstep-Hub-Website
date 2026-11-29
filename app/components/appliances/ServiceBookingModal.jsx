'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronRight, ArrowLeft, Search, Loader2, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocationContext } from '@/context/LocationContext';
import { getImageUrl } from '@/config/env';

export function ServiceBookingModal({ isOpen, onClose }) {
    const router = useRouter();
    const { location } = useLocationContext();
    const [step, setStep] = useState(1);
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
    if (prevIsOpen !== isOpen) {
        setPrevIsOpen(isOpen);
        if (isOpen) {
            setStep(1);
            setSelectedCategory(null);
            setSubCategories([]);
            setSearchQuery('');
        }
    }

    useEffect(() => {
        let isCancelled = false;
        if (isOpen) {
            const body = location?.lat && location?.lng
                ? { lattitude: location.lat, longitude: location.lng }
                : {};
            fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/getallcategorys`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            })
                .then(res => res.json())
                .then(data => {
                    if (isCancelled) return;
                    if (data.success && data.data) {
                        setCategories(data.data);
                    }
                })
                .catch(error => {
                    if (isCancelled) return;
                    console.error('Failed to fetch categories:', error);
                })
                .finally(() => {
                    if (!isCancelled) setLoading(false);
                });
        }
        return () => { isCancelled = true; };
    }, [isOpen, location]);

    const handleCategorySelect = async (category) => {
        setSelectedCategory(category);
        setSearchQuery('');
        setLoading(true);
        try {
            const body = {
                slug: category.slug,
                ...(location?.lat && location?.lng ? { lattitude: location.lat, longitude: location.lng } : {})
            };

            // Fetch subcategories
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/applience-repairs-website/getsubcategorysbycategoryid`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const data = await response.json();
            if (data.success && data.data) {
                setSubCategories(data.data);
                setStep(2); // Move to next step
            } else {
                // Direct redirect if no subcategories found (fallback)
                // Navigate to the category page using slug
                onClose();
                router.push(`/${category.slug}`);
            }
        } catch (error) {
            console.error('Failed to fetch subcategories:', error);
            // Fallback redirect
            router.push(`/${category.slug}`);
            onClose();
        } finally {
            setLoading(false);
        }
    };

    const handleSubCategorySelect = (subCategory) => {
        // Store selection for persistence if needed
        localStorage.setItem('selectedService', JSON.stringify({
            id: subCategory._id,
            name: subCategory.name,
            servicetypeName: subCategory.servicetypeName || subCategory.name,
            image: subCategory.image
        }));

        // Redirect to dedicated root-level appliance listing page
        const subCategorySlug = subCategory.slug || subCategory._id;
        if (subCategorySlug) {
            router.push(`/${subCategorySlug}`);
        } else {
            router.push('/appliances');
        }
        onClose();
    };

    const filteredCategories = categories.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredSubCategories = subCategories.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm cursor-pointer"
                    aria-hidden="true"
                />

                {/* Modal Content */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 14 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-[0_24px_64px_-12px_rgba(15,23,42,0.28)] overflow-hidden flex flex-col max-h-[84vh] border border-slate-200"
                >
                    <div className="h-1 w-full bg-gradient-to-r from-[#037166] via-[#04a99d] to-[#025951] shrink-0" />

                    {/* Compact Header */}
                    <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/70 shrink-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                            {step > 1 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setStep(step - 1);
                                    }}
                                    aria-label="Back to categories"
                                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#037166] hover:border-[#037166]/30 transition-colors shrink-0"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                </button>
                            )}
                            <div className="w-8 h-8 rounded-lg bg-[#037166]/10 border border-[#037166]/20 flex items-center justify-center text-[#037166] shrink-0">
                                <Sparkles className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate">
                                    {step === 1 ? "Select Appliance Category" : selectedCategory?.name || "Select Service"}
                                </h3>
                                <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                                    {step === 1 ? "Choose a category to view pricing & book" : "Pick a specific repair or service"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#037166] border border-[#037166]/20">
                                Step {step} of 2
                            </span>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close modal"
                                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Compact Search Bar */}
                    <div className="px-4 py-2.5 sm:px-5 bg-white border-b border-slate-100 shrink-0">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                            <input
                                type="text"
                                placeholder={step === 1 ? "Search categories (e.g. AC, TV, Fridge)..." : "Search specific services..."}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:border-[#037166] focus:bg-white focus:ring-4 focus:ring-[#037166]/10 transition-all"
                            />
                        </div>
                    </div>

                    {/* Content Area - Compact Single-View Grid */}
                    <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 custom-scrollbar bg-white">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                                <Loader2 className="w-7 h-7 animate-spin mb-2.5 text-[#037166]" />
                                <p className="font-semibold uppercase tracking-wider text-[11px] text-slate-500">Loading Options...</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                                {step === 1 ? (
                                    // Categories Grid
                                    filteredCategories.map((cat) => (
                                        <motion.button
                                            key={cat._id}
                                            type="button"
                                            onClick={() => handleCategorySelect(cat)}
                                            whileHover={{ y: -2 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="group flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#037166] hover:bg-emerald-50/30 hover:shadow-sm transition-all text-left"
                                        >
                                            <div className="w-11 h-11 rounded-lg bg-slate-50 overflow-hidden shrink-0 border border-slate-200/80">
                                                <Image
                                                    src={getImageUrl(cat.image)}
                                                    alt={cat.name}
                                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                    width={100}
                                                    height={100}
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 group-hover:text-[#037166] transition-colors leading-snug line-clamp-2">
                                                    {cat.name}
                                                </h4>
                                                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mt-0.5">
                                                    Select
                                                </span>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#037166] group-hover:translate-x-0.5 transition-all shrink-0" />
                                        </motion.button>
                                    ))
                                ) : (
                                    // Subcategories Grid
                                    filteredSubCategories.map((sub) => (
                                        <motion.button
                                            key={sub._id}
                                            type="button"
                                            onClick={() => handleSubCategorySelect(sub)}
                                            whileHover={{ y: -2 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="group flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#037166] hover:bg-emerald-50/30 hover:shadow-sm transition-all text-left"
                                        >
                                            <div className="w-11 h-11 rounded-lg bg-slate-50 overflow-hidden shrink-0 border border-slate-200/80">
                                                <Image
                                                    src={getImageUrl(sub.image)}
                                                    alt={sub.name}
                                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                        e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-slate-50"><svg class="w-5 h-5 text-[#037166]/30" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg></div>';
                                                    }}
                                                    width={100}
                                                    height={100}
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 group-hover:text-[#037166] transition-colors leading-snug line-clamp-2">
                                                    {sub.name}
                                                </h4>
                                                <span className="text-[10px] text-[#037166] font-semibold uppercase tracking-wider block mt-0.5">
                                                    Book Now
                                                </span>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#037166] group-hover:translate-x-0.5 transition-all shrink-0" />
                                        </motion.button>
                                    ))
                                )}
                            </div>
                        )}

                        {/* Empty States */}
                        {!loading && step === 1 && filteredCategories.length === 0 && (
                            <div className="text-center py-10">
                                <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                <p className="text-xs sm:text-sm text-slate-500 font-semibold">No categories found matching &quot;{searchQuery}&quot;</p>
                            </div>
                        )}
                        {!loading && step === 2 && filteredSubCategories.length === 0 && (
                            <div className="text-center py-10">
                                <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                <p className="text-xs sm:text-sm text-slate-500 font-semibold">No services found matching &quot;{searchQuery}&quot;</p>
                            </div>
                        )}
                    </div>

                    {/* Compact Footer Progress */}
                    <div className="px-4 py-2.5 sm:px-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500 shrink-0">
                        <span>{step === 1 ? '1. Choose Category → 2. Select Service' : `Category: ${selectedCategory?.name}`}</span>
                        <div className="flex items-center gap-1.5">
                            <div className={`h-1.5 w-10 rounded-full transition-all duration-300 ${step >= 1 ? 'bg-[#037166]' : 'bg-slate-200'}`} />
                            <div className={`h-1.5 w-10 rounded-full transition-all duration-300 ${step >= 2 ? 'bg-[#037166]' : 'bg-slate-200'}`} />
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
