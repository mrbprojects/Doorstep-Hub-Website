'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { isObjectId } from '@/utils/slugHelper';
import { ArrowLeft, Home, Briefcase, MapPin, Plus, Check, Trash2, Edit2, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { trackLeadEvent } from '@/lib/leadTracking';
import { useAuth } from '@/context/AuthContext';
import { useServiceCart } from '@/context/ServiceCartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthModal } from '@/components/auth/AuthModal';
import { locationManager } from '@/services/locationManager';
import { LocationMismatchModal } from '@/components/shared/LocationMismatchModal';
import { useMounted } from '@/hooks/useMounted';

function PGAddressContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, token, isAuthenticated } = useAuth();
    const { } = useServiceCart();

    const providerId = searchParams.get('providerId');
    const providerSlug = searchParams.get('providerSlug');
    const providerParam = providerSlug || providerId;
    const [providerResolvedId, setProviderResolvedId] = useState(providerParam);
    
    

    // BUG-11 FIX: Read user's city/state from stored location data
    const getDefaultCityState = () => {
        try {
            const stored = localStorage.getItem('user_location_data');
            if (stored) {
                const parsed = JSON.parse(stored);
                return {
                    cityName: parsed.cityName || parsed.city || 'Hyderabad',
                    stateName: parsed.stateName || parsed.state || 'Telangana',
                };
            }
        } catch { /* ignore */ }
        return { cityName: 'Hyderabad', stateName: 'Telangana' };
    };

    const mounted = useMounted();
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [locationMismatch, setLocationMismatch] = useState(null);
    const [newAddress, setNewAddress] = useState({
        name: '', phone: '', type: 'Home', area: '', flat: '',
        postalCode: '', addressLineOne: '', addressLineTwo: '',
        stateName: 'Telangana', cityName: 'Hyderabad', defaultAddress: false,
        latitude: 17.4126, longitude: 78.2676
    });

    const [citySuggestions, setCitySuggestions] = useState([]);
    const [isSearchingCity, setIsSearchingCity] = useState(false);

    // Debounced Search for City/Area Suggestions
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (newAddress.cityName.trim().length >= 3) {
                setIsSearchingCity(true);
                try {
                    const results = await locationManager.searchLocation(newAddress.cityName);
                    setCitySuggestions(results);
                } catch {
                    console.error('City search failed:');
                } finally {
                    setIsSearchingCity(false);
                }
            } else {
                setCitySuggestions([]);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [newAddress.cityName]);

    const handleSelectCitySuggestion = async (place) => {
        setIsSearchingCity(true);
        try {
            const details = await locationManager.setManualLocation(place.place_id);
            setMapCoords({ lat: details.lat, lng: details.lng });
            setMapKey(k => k + 1);
            setNewAddress(prev => ({
                ...prev,
                cityName: details.city || details.shortAddress.split(',')[0] || '',
                stateName: details.state || prev.stateName,
                area: details.area || prev.area,
                postalCode: details.postalCode || prev.postalCode,
                latitude: details.lat,
                longitude: details.lng
            }));
            setCitySuggestions([]);
        } catch {
            console.error('Failed to set city from suggestion:');
        } finally {
            setIsSearchingCity(false);
        }
    };

    // GPS / Map state
    const [gpsLoading, setGpsLoading] = useState(false);
    const [mapCoords, setMapCoords] = useState({ lat: 17.4126, lng: 78.2676 }); // Default: Hyderabad
    const [mapKey, setMapKey] = useState(0); // force iframe refresh

    const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${mapCoords.lng - 0.005}%2C${mapCoords.lat - 0.003}%2C${mapCoords.lng + 0.005}%2C${mapCoords.lat + 0.003}&layer=mapnik&marker=${mapCoords.lat}%2C${mapCoords.lng}`;

    const handleDetectLocation = () => {
        if (!navigator.geolocation) {
            toast.error('Geolocation is not supported by your browser');
            return;
        }
        setGpsLoading(true);
        toast.info('Detecting your location…');

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                setMapCoords({ lat: latitude, lng: longitude });
                setMapKey(k => k + 1);

                try {
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=en`,
                        { headers: { 'Accept-Language': 'en' } }
                    );
                    const data = await res.json();
                    if (data && data.address) {
                        const addr = data.address;
                        setNewAddress(prev => ({
                            ...prev,
                            area: addr.suburb || addr.neighbourhood || addr.residential || addr.road || '',
                            cityName: addr.city || addr.town || addr.village || 'Hyderabad',
                            stateName: addr.state || 'Telangana',
                            postalCode: addr.postcode || '',
                            addressLineOne: data.display_name,
                            latitude: latitude,
                            longitude: longitude
                        }));
                        toast.success('Location detected!');
                    }
                } catch (e) {
                    console.error('Reverse Geocode Error:', e);
                } finally {
                    setGpsLoading(false);
                }
            },
            () => {
                setGpsLoading(false);
                toast.error('Failed to get location. Please enter manually.');
            },
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
    };

    const fetchAddresses = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/useraddress/getuseraddress`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
            });
            const data = await response.json();
            if (data.success) {
                setAddresses(data.data || []);
                if (!selectedAddress && data.data?.length > 0) {
                    const def = data.data.find(a => a.defaultAddress) || data.data[0];
                    setSelectedAddress(def);
                }
            }
        } catch {
            toast.error('Failed to load addresses');
        } finally {
            setLoading(false);
        }
    }, [token, selectedAddress]);

    useEffect(() => {
        let isCancelled = false;
        if (isAuthenticated && token) {
            fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/useraddress/getuseraddress`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
            })
                .then(res => res.json())
                .then(data => {
                    if (isCancelled) return;
                    if (data.success) {
                        setAddresses(data.data || []);
                        setSelectedAddress(prev => {
                            if (!prev && data.data?.length > 0) {
                                return data.data.find(a => a.defaultAddress) || data.data[0];
                            }
                            return prev;
                        });
                    }
                })
                .catch(() => {
                    if (!isCancelled) toast.error('Failed to load addresses');
                });
        } else if (!isAuthenticated) {
            const timer = setTimeout(() => {
                setShowAuthModal(true);
            }, 500);
            return () => clearTimeout(timer);
        }
        return () => { isCancelled = true; };
    }, [isAuthenticated, token]);

    const handleAddOrUpdateAddress = async () => {
        if (!newAddress.name || !newAddress.phone || !newAddress.area || !newAddress.flat || !newAddress.postalCode) {
            toast.error('Please fill in required fields');
            return;
        }
        setLoading(true);
        try {
            const url = editingAddress
                ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/app/useraddress/edituseraddress/${editingAddress._id}`
                : `${process.env.NEXT_PUBLIC_API_BASE_URL}/app/useraddress/addaddress`;
            const method = editingAddress ? 'PUT' : 'POST';
            const payload = {
                ...newAddress,
                latitude: newAddress.latitude.toString(),
                longitude: newAddress.longitude.toString(),
                defaultAddress: addresses.length === 0 ? true : newAddress.defaultAddress
            };
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            if (data.success) {
                toast.success(editingAddress ? 'Address updated' : 'Address added');
                setShowAddForm(false);
                setEditingAddress(null);
                setNewAddress({
                    name: '', phone: '', type: 'Home', area: '', flat: '',
                    postalCode: '', addressLineOne: '', addressLineTwo: '',
                    stateName: 'Telangana', cityName: 'Hyderabad', defaultAddress: false,
                    latitude: 17.4126, longitude: 78.2676
                });
                fetchAddresses();
            } else {
                toast.error(data.message || 'Action failed');
            }
        } catch {
            toast.error('Error processing address');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAddress = async (id) => {
        if (!confirm('Delete this address?')) return;
        setLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/useraddress/deleteuseraddress/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                toast.success('Address deleted');
                fetchAddresses();
                if (selectedAddress?._id === id) setSelectedAddress(null);
            }
        } catch { toast.error('Failed to delete'); }
        finally { setLoading(false); }
    };

    // Resolve slug to ObjectId once (backend requires providerId)
    useEffect(() => {
        const resolveProvider = async () => {
            if (!providerParam || isObjectId(providerParam)) {
                setProviderResolvedId(providerParam);
                return;
            }
            try {
                const resp = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/professional-services-flow/public/single-professional-provider`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ providerSlug: providerParam })
                });
                const data = await resp.json();
                const store = data?.storeData?.[0];
                const id = store?._id || store?.providerId;
                setProviderResolvedId(id || providerParam);
            } catch {
                console.warn('Could not resolve provider slug to id for PG booking address; using slug');
                setProviderResolvedId(providerParam);
            }
        };
        resolveProvider();
    }, [providerParam]);

    const handleContinue = async () => {
        if (!selectedAddress) { toast.error('Please select an address'); return; }
        setLoading(true);
        try {
            // Preflight location verification if provider is resolved
            if (providerResolvedId && selectedAddress?._id && token) {
                try {
                    const valRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/service-cart/validate-booking-location`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            providerId: providerResolvedId,
                            serviceAddressId: selectedAddress._id
                        })
                    });
                    const valData = await valRes.json();
                    if (valData.success && valData.matched === false) {
                        setLocationMismatch({
                            userCity: valData.userCity,
                            providerCity: valData.providerCity,
                            providerName: valData.providerName || 'Selected PG / Hostel'
                        });
                        setLoading(false);
                        return;
                    }
                } catch (valErr) {
                    console.warn('Location validation check error:', valErr);
                }
            }

            sessionStorage.setItem('selected_address', JSON.stringify(selectedAddress));
            trackLeadEvent({
                eventType: 'LOCATION_ADDED',
                vertical: 'pghostels',
                city: selectedAddress.cityName,
                area: selectedAddress.area,
                pincode: selectedAddress.postalCode,
            });
            // Pass providerId so confirm page can recover cart context if needed
            const confirmUrl = providerResolvedId
                ? `/pghostels/booking/confirm?providerId=${providerResolvedId}`
                : '/pghostels/booking/confirm';
            router.push(confirmUrl);
        } catch {
            toast.error('Failed to proceed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const openEditModal = (addr) => {
        setEditingAddress(addr);
        setNewAddress({
            name: addr.name, phone: addr.phone, type: addr.type, area: addr.area, flat: addr.flat,
            postalCode: addr.postalCode, addressLineOne: addr.addressLineOne, addressLineTwo: addr.addressLineTwo,
            stateName: addr.stateName || 'Telangana', cityName: addr.cityName || 'Hyderabad', defaultAddress: addr.defaultAddress
        });
        setShowAddForm(true);
    };

    const getIcon = (type) => {
        const lower = type?.toLowerCase() || '';
        if (lower.includes('home')) return Home;
        if (lower.includes('work') || lower.includes('office')) return Briefcase;
        return MapPin;
    };

    if (!mounted) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-[#037166]" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 overflow-x-hidden pb-28 pt-20">
            {/* Header — inline, scrolls with page */}
            <section className="bg-gradient-to-r from-[#025951] via-[#037166] to-[#04887b] border-b border-white/10 shadow-sm overflow-x-hidden">
                <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
                    <div className="flex items-center justify-between gap-4 mb-4">
                        <motion.button
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            onClick={() => providerParam
                                ? router.push(`/${providerParam}`)
                                : router.back()
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all text-xs font-semibold"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Back
                        </motion.button>
                        <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                            Step 2 of 3
                        </span>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.05 }}
                            className="flex items-center gap-3 shrink-0"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white shrink-0">
                                <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-bold tracking-tight !text-white">
                                    Select Booking Address
                                </h1>
                                <p className="text-xs sm:text-sm !text-white/80">
                                    Confirm your contact &amp; billing address for this stay
                                </p>
                            </div>
                        </motion.div>

                        <div className="w-full lg:max-w-md">
                            <div className="flex items-center gap-2">
                                {['Select PG', 'Address', 'Confirm & Pay'].map((step, index) => {
                                    const isCompleted = index < 1;
                                    const isCurrent = index === 1;
                                    return (
                                        <React.Fragment key={step}>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${isCompleted ? 'bg-white shadow-sm' : isCurrent ? 'bg-white ring-4 ring-white/25 shadow-md' : 'bg-white/20 border border-white/25'}`}>
                                                    {isCompleted ? (
                                                        <Check className="w-4 h-4 text-[#037166] stroke-[2.5]" />
                                                    ) : (
                                                        <span className={`text-xs font-bold ${isCurrent ? 'text-[#037166]' : 'text-white/80'}`}>{index + 1}</span>
                                                    )}
                                                </div>
                                                <span className={`text-[11px] font-semibold uppercase tracking-wider hidden sm:inline ${isCurrent ? 'text-white' : 'text-white/75'}`}>{step}</span>
                                            </div>
                                            {index < 2 && (
                                                <div className={`h-0.5 flex-1 mx-1.5 rounded-full transition-all ${isCompleted ? 'bg-white/80' : 'bg-white/25'}`} />
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <div>
                        <h2 className="text-lg sm:text-xl font-bold text-slate-900">Saved Addresses</h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Select an existing address or add a new one for booking confirmation.
                        </p>
                    </div>
                    {!showAddForm && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditingAddress(null);
                                const { cityName, stateName } = getDefaultCityState();
                                setNewAddress({
                                    name: user?.name || '', phone: user?.mobile || user?.phone || '', type: 'Home', area: '', flat: '',
                                    postalCode: '', addressLineOne: '', addressLineTwo: '',
                                    stateName, cityName, defaultAddress: false
                                });
                                setShowAddForm(true);
                                setTimeout(() => handleDetectLocation(), 100);
                            }}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#037166]/30 bg-white text-[#037166] hover:bg-emerald-50/70 text-sm font-semibold shadow-2xs transition-all shrink-0"
                        >
                            <Plus className="w-4 h-4" />
                            Add New Address
                        </button>
                    )}
                </div>

                {loading && addresses.length === 0 ? (
                    <div className="flex justify-center py-20 bg-white rounded-2xl border border-slate-200">
                        <Loader2 className="w-9 h-9 animate-spin text-[#037166]" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                        {addresses.length === 0 && !loading && (
                            <div className="md:col-span-2 text-center py-12 px-6 border border-dashed border-slate-300 bg-white rounded-2xl">
                                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
                                    <MapPin className="w-6 h-6" />
                                </div>
                                <p className="text-sm font-semibold text-slate-800">No saved addresses found</p>
                                <p className="text-xs text-slate-500 mt-1">Click &ldquo;Add New Address&rdquo; above to add one.</p>
                            </div>
                        )}
                        {addresses.map((address, index) => {
                            const Icon = getIcon(address.type);
                            const isSelected = selectedAddress?._id === address._id;
                            const formattedAddress = [address.flat, address.area, address.cityName]
                                .map((part) => (part || '').trim())
                                .filter(Boolean)
                                .join(', ');

                            return (
                                <motion.div
                                    key={address._id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    onClick={() => setSelectedAddress(address)}
                                    className={`relative cursor-pointer rounded-2xl p-5 bg-white transition-all duration-200 ${isSelected
                                        ? 'border-2 border-[#037166] ring-4 ring-[#037166]/10 shadow-md'
                                        : 'border border-slate-200 hover:border-slate-300 hover:shadow-sm'
                                        }`}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-[#037166]/10 text-[#037166]' : 'bg-slate-100 text-slate-500'}`}>
                                            <Icon className="w-5 h-5" />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-base font-bold text-slate-900 capitalize truncate">
                                                    {address.type || 'Address'}
                                                </h3>
                                                {address.defaultAddress && (
                                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-[#037166]/20 text-[#037166] text-[10px] font-bold uppercase tracking-wider shrink-0">
                                                        Default
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm font-semibold text-slate-800 truncate">{address.name}</p>
                                            <p className="text-xs sm:text-sm text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                                {formattedAddress || 'Address details not provided'}
                                            </p>
                                        </div>

                                        <div className="flex flex-col items-end gap-2 shrink-0">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${isSelected ? 'bg-[#037166] text-white' : 'border-2 border-slate-300 bg-white'}`}>
                                                {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                                            </div>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); openEditModal(address); }}
                                                    aria-label="Edit address"
                                                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#037166] hover:border-[#037166]/30 hover:bg-emerald-50/50 transition-colors"
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteAddress(address._id); }}
                                                    aria-label="Delete address"
                                                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

                {/* Inline Add/Edit Form */}
                <AnimatePresence>
                    {showAddForm && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-6 overflow-hidden"
                        >
                            <div className="bg-white p-6 sm:p-7 rounded-2xl shadow-sm border border-slate-200">
                                <div className="flex justify-between items-center pb-4 mb-6 border-b border-slate-100">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">
                                            {editingAddress ? 'Edit Address' : 'Add New Address'}
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Use GPS auto-detect or enter your address details manually.
                                        </p>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => setShowAddForm(false)}>
                                        <X className="h-5 w-5 text-slate-500" />
                                    </Button>
                                </div>

                                <div className="space-y-4">
                                    <div className="relative w-full h-48 bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                                        <iframe
                                            key={mapKey}
                                            src={mapSrc}
                                            className="w-full h-full border-0"
                                            title="Location Map"
                                            loading="lazy"
                                        />
                                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-full max-w-xs px-4">
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={handleDetectLocation}
                                                disabled={gpsLoading}
                                                className="w-full shadow-md bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 flex items-center justify-center gap-2 font-semibold"
                                            >
                                                {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin text-[#037166]" /> : <MapPin className="w-4 h-4 text-[#037166]" />}
                                                {gpsLoading ? 'Detecting...' : 'Use My Current Location'}
                                            </Button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                                            Address Label
                                        </label>
                                        <div className="flex gap-2.5">
                                            {['Home', 'Office', 'Friends & Relative'].map(type => (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    onClick={() => setNewAddress({ ...newAddress, type })}
                                                    className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${newAddress.type === type ? 'bg-[#037166] text-white border-[#037166] shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                                            <Input className="text-slate-900 bg-slate-50 border-slate-200 focus:bg-white" placeholder="Full Name" value={newAddress.name} onChange={e => setNewAddress({ ...newAddress, name: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile Number</label>
                                            <Input className="text-slate-900 bg-slate-50 border-slate-200 focus:bg-white" placeholder="Mobile Number" value={newAddress.phone} onChange={e => setNewAddress({ ...newAddress, phone: e.target.value })} />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Flat / House No</label>
                                        <div className="relative">
                                            <Input className="text-slate-900 bg-slate-50 border-slate-200 focus:bg-white pr-24" placeholder="Flat / House No" value={newAddress.flat} onChange={e => setNewAddress({ ...newAddress, flat: e.target.value })} />
                                            <button
                                                type="button"
                                                onClick={(e) => { e.preventDefault(); handleDetectLocation(); }}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#037166]/10 text-[#037166] text-[10px] font-bold rounded-md border border-[#037166]/20 hover:bg-[#037166]/20 transition-all uppercase"
                                            >
                                                {gpsLoading ? '...' : 'Detect'}
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Area / Colony</label>
                                        <div className="relative">
                                            <Input className="text-slate-900 bg-slate-50 border-slate-200 focus:bg-white pr-14" placeholder="Area / Colony" value={newAddress.area} onChange={e => setNewAddress({ ...newAddress, area: e.target.value })} />
                                            {newAddress.area && (
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] bg-emerald-50 text-[#037166] border border-[#037166]/20 px-1.5 py-0.5 rounded font-semibold">Auto</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-3 gap-4">
                                        <div className="relative">
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                                            <Input
                                                className="text-slate-900 bg-slate-50 border-slate-200 focus:bg-white"
                                                placeholder="City"
                                                value={newAddress.cityName}
                                                onChange={e => setNewAddress({ ...newAddress, cityName: e.target.value })}
                                            />
                                            {isSearchingCity && (
                                                <Loader2 className="absolute right-3 bottom-2.5 w-4 h-4 animate-spin text-[#037166]" />
                                            )}

                                            {/* Suggestions Dropdown */}
                                            {citySuggestions.length > 0 && (
                                                <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                                                    {citySuggestions.map((p, i) => (
                                                        <button
                                                            key={i}
                                                            type="button"
                                                            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-sm border-b last:border-0"
                                                            onClick={() => handleSelectCitySuggestion(p)}
                                                        >
                                                            <div className="font-semibold text-slate-800">{p.main_text}</div>
                                                            <div className="text-[11px] text-slate-500">{p.secondary_text}</div>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">State</label>
                                            <Input className="text-slate-900 bg-slate-50 border-slate-200 focus:bg-white" placeholder="State" value={newAddress.stateName} onChange={e => setNewAddress({ ...newAddress, stateName: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Pincode</label>
                                            <Input className="text-slate-900 bg-slate-50 border-slate-200 focus:bg-white" placeholder="Pincode" value={newAddress.postalCode} onChange={e => setNewAddress({ ...newAddress, postalCode: e.target.value })} />
                                        </div>
                                    </div>

                                    <div className="flex gap-3 pt-3 border-t border-slate-100">
                                        <Button variant="outline" className="flex-1 text-slate-700 border-slate-300" onClick={() => setShowAddForm(false)}>Cancel</Button>
                                        <Button className="flex-1 bg-[#037166] hover:bg-[#025951] text-white font-semibold" onClick={handleAddOrUpdateAddress}>
                                            {loading ? 'Saving...' : 'Save Address'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Proceed to Booking — Corporate Action Bar */}
                <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                            Selected Booking Address
                        </span>
                        {selectedAddress ? (
                            <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                                {selectedAddress.type || 'Address'} &mdash; {[selectedAddress.flat, selectedAddress.area, selectedAddress.cityName].map(p => (p || '').trim()).filter(Boolean).join(', ')}
                            </p>
                        ) : (
                            <p className="text-sm text-slate-500 mt-0.5">
                                Please select or add an address to continue.
                            </p>
                        )}
                    </div>
                    <Button
                        onClick={handleContinue}
                        disabled={!selectedAddress || showAddForm || loading}
                        className="w-full sm:w-auto min-w-[220px] h-12 px-6 text-sm font-semibold bg-gradient-to-r from-[#037166] to-[#025951] hover:from-[#025951] hover:to-[#024740] text-white rounded-xl shadow-sm shadow-[#037166]/20 shrink-0"
                    >
                        {loading ? 'Processing...' : 'Proceed to Booking'}
                    </Button>
                </div>
            </div>

            <AuthModal
                isOpen={showAuthModal}
                onClose={() => {
                    setShowAuthModal(false);
                    if (!isAuthenticated) router.back();
                }}
            />

            <LocationMismatchModal
                mismatch={locationMismatch}
                onClose={() => setLocationMismatch(null)}
                browseUrl="/pghostels"
                providerLabel="PG / Hostel"
            />
        </div>
    );
}

export default function PGAddressPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <PGAddressContent />
        </Suspense>
    );
}
