"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import ElderCareFacilityClient from "./ElderCareFacilityClient";
import { PRO_API_BASE } from "@/lib/proApiBase";

const API_BASE = `${PRO_API_BASE}/public/b`;

export default function PublicBusinessClient({
  slug,
  initialPayload,
  isPreviewMode = false,
  querySrc,
  queryStyle,
  queryAction,
}) {
  const [data] = useState(initialPayload?.data || null);
  const eligible = Boolean(initialPayload?.eligible);

  if (eligible && data?.segmentKey === "elder_care") {
    return (
      <ElderCareFacilityClient
        slug={slug}
        data={data}
        isPreviewMode={isPreviewMode}
        querySrc={querySrc}
        queryStyle={queryStyle}
        queryAction={queryAction}
      />
    );
  }

  const services = useMemo(() => (Array.isArray(data?.services) ? data.services : []), [data]);
  const gallery = useMemo(() => {
    const list = [
      ...(Array.isArray(data?.gallery) ? data.gallery : []),
      ...(data?.coverImage ? [data.coverImage] : []),
      ...(data?.logo ? [data.logo] : []),
    ].filter(Boolean);
    return Array.from(new Set(list));
  }, [data]);

  const [selectedIds, setSelectedIds] = useState(() =>
    services.length > 0 ? [services[0]._id || services[0].id] : []
  );
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState("11:00 AM");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [previewService, setPreviewService] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!slug || !eligible) return;
    fetch(`${API_BASE}/${encodeURIComponent(slug)}/availability?date=${encodeURIComponent(date)}`)
      .then((r) => r.json())
      .then((json) => {
        const d = json?.data;
        if (d) {
          const all = [
            ...(d.morningSlots || []),
            ...(d.afternoonSlots || []),
            ...(d.eveningSlots || []),
          ];
          setSlots(all);
          const firstAvail = all.find((s) => s.available);
          if (firstAvail) setSelectedTime(firstAvail.time);
        }
      })
      .catch(() => {});
  }, [slug, date, eligible]);

  if (!data || !eligible) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center shadow-sm">
          <ShieldCheck className="w-12 h-12 text-[#00796B] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0F172A]">
            {data?.businessName || "Business Profile"}
          </h1>
          <p className="text-sm text-[#475569] mt-2">
            {initialPayload?.message ||
              "This business profile is currently undergoing verification."}
          </p>
          <Link
            href="/"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-[#00796B] text-white text-sm font-semibold"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const selectedServices = services.filter((s) => selectedIds.includes(s._id || s.id));
  const estimatedTotal = selectedServices.reduce((sum, s) => sum + Number(s.price || 0), 0);

  const toggleService = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const cleanPhone = customerPhone.replace(/\D/g, "").slice(-10);
    if (!customerName.trim() || cleanPhone.length < 10) {
      setError("Please enter your full name and 10-digit mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-platform": "website" },
        body: JSON.stringify({
          providerId: data.providerId,
          verticalKey: data.segmentKey,
          requestType:
            data.segmentKey === "pg_hostels" || data.segmentKey === "elder_care"
              ? "visit"
              : "appointment",
          customerName: customerName.trim(),
          customerPhone: cleanPhone,
          selectedServices: selectedServices.map((s) => ({
            serviceId: s._id || s.id,
            name: s.name,
            price: Number(s.price || 0),
            durationMinutes: Number(s.durationMinutes || 45),
            quantity: 1,
          })),
          appointmentDate: date,
          appointmentTime: selectedTime,
          notes: notes.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.message || "Unable to submit request.");
      } else {
        setConfirmedBooking(json.data);
      }
    } catch {
      setError("Network error while sending booking request.");
    } finally {
      setSubmitting(false);
    }
  };

  const directionsUrl =
    data.latitude && data.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${data.latitude},${data.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          data.address || data.businessName
        )}`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Header Bar */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-lg text-[#00796B]">
            <span>Doorstep Hub</span>
          </Link>
          <div className="flex items-center gap-3 text-sm text-[#475569]">
            <span className="hidden sm:inline-flex items-center gap-1 bg-[#E6F5F1] text-[#00796B] px-3 py-1.5 rounded-full font-semibold">
              <MapPin className="w-3.5 h-3.5" />
              {data.area ? `${data.area}, ${data.cityName}` : data.cityName}
            </span>
            <Link
              href="/account/bookings"
              className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              My requests
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Breadcrumbs */}
        <nav className="text-xs text-[#64748B] mb-4 flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-[#00796B]">
            Home
          </Link>
          <span>›</span>
          <span>{data.verticalName}</span>
          <span>›</span>
          <span className="text-[#0F172A] font-semibold">{data.businessName}</span>
        </nav>

        {/* Top Identity Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {data.businessName}
              </h1>
              {data.isVerified && (
                <span className="inline-flex items-center gap-1 bg-[#E6F5F1] text-[#00796B] text-xs font-bold px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified
                </span>
              )}
              {data.ratingSummary?.averageRating ? (
                <span className="inline-flex items-center gap-1 bg-[#FFFBEB] text-[#0F172A] text-xs font-bold px-2.5 py-1 rounded-lg">
                  <Star className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]" />
                  {data.ratingSummary.averageRating.toFixed(1)} ({data.ratingSummary.totalReviews}{" "}
                  reviews)
                </span>
              ) : null}
            </div>
            <p className="text-sm text-[#475569] mt-1">
              {data.verticalName} • {data.area ? `${data.area}, ` : ""}
              {data.cityName}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {data.publicContact?.phone ? (
              <a
                href={`tel:${data.publicContact.phone}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#00796B] text-[#00796B] text-sm font-bold bg-white hover:bg-[#E6F5F1]"
              >
                <Phone className="w-4 h-4" /> Call
              </a>
            ) : null}
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-[#0F172A] text-sm font-bold bg-white hover:bg-[#F8FAFC]"
            >
              <MapPin className="w-4 h-4 text-[#00796B]" /> Directions
            </a>
            <button
              type="button"
              onClick={() => setSaved((p) => !p)}
              className="p-2.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC]"
              aria-label="Save business"
            >
              <Bookmark
                className={`w-4 h-4 ${saved ? "text-[#00796B] fill-[#00796B]" : "text-[#475569]"}`}
              />
            </button>
          </div>
        </div>

        {/* 2-Column Desktop Layout (Reference Image 4) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN (7 cols): Photo Mosaic + Info + Services & Rates + Amenities + Reviews */}
          <div className="lg:col-span-7 space-y-6">
            {/* Photo Mosaic */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 rounded-2xl overflow-hidden bg-white border border-[#E2E8F0] p-2">
              <div
                onClick={() => gallery.length && setLightboxOpen(true)}
                className="sm:col-span-2 sm:row-span-2 h-64 sm:h-72 rounded-xl overflow-hidden bg-[#E6F5F1] cursor-pointer flex items-center justify-center"
              >
                {gallery[0] ? (
                  <img
                    src={gallery[0]}
                    alt={data.businessName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Sparkles className="w-10 h-10 text-[#00796B]" />
                )}
              </div>
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  onClick={() => gallery.length && setLightboxOpen(true)}
                  className="h-32 sm:h-[139px] rounded-xl overflow-hidden bg-[#F1F5F9] cursor-pointer relative flex items-center justify-center"
                >
                  {gallery[idx] ? (
                    <img
                      src={gallery[idx]}
                      alt={`${data.businessName} photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-[#94A3B8] font-medium">
                      {data.verticalName}
                    </span>
                  )}
                  {idx === 4 && gallery.length > 1 && (
                    <div className="absolute inset-0 bg-slate-900/55 flex items-center justify-center text-white text-xs font-bold">
                      View all {gallery.length} photos
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Address & Hours Strip */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-sm text-[#475569]">
                <MapPin className="w-4 h-4 text-[#00796B] mt-0.5 shrink-0" />
                <span>{data.address}</span>
              </div>
              <div className="flex items-center gap-2 text-sm shrink-0">
                <Clock className="w-4 h-4 text-[#15803D]" />
                <span className="font-bold text-[#15803D]">Open now</span>
                <span className="text-[#475569]">{data.operatingHours}</span>
              </div>
            </div>

            {/* Services & Rates */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
              <h2 className="text-xl font-extrabold text-[#0F172A]">Services & rates</h2>
              <p className="text-sm text-[#475569] mt-0.5 mb-4">
                Choose services for your appointment request.
              </p>

              {services.length > 0 ? (
                <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
                  {services.map((srv) => {
                    const sid = srv._id || srv.id;
                    const checked = selectedIds.includes(sid);
                    const previewImgs = Array.from(
                      new Set([
                        ...(Array.isArray(srv.images) ? srv.images : []),
                        ...(Array.isArray(srv.banner_images) ? srv.banner_images : []),
                        ...(srv.image ? [srv.image] : []),
                      ].filter(Boolean))
                    );
                    const finalImgs = previewImgs.length > 0 ? previewImgs : gallery;
                    return (
                      <div
                        key={sid}
                        onClick={() => toggleService(sid)}
                        className={`flex items-center justify-between gap-4 p-3.5 cursor-pointer transition ${
                          checked ? "bg-[#E6F5F1]/60" : "bg-white hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              checked
                                ? "border-[#00796B] bg-[#00796B] text-white"
                                : "border-[#CBD5E1]"
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewService({ ...srv, previewImgs: finalImgs });
                            }}
                            className="relative w-14 h-14 rounded-md overflow-hidden border border-[#E2E8F0] bg-[#E6F5F1] shrink-0 group"
                            title="Click to preview images"
                          >
                            {finalImgs[0] ? (
                              <img src={finalImgs[0]} alt={srv.name} className="w-full h-full object-cover" />
                            ) : (
                              <Sparkles className="w-5 h-5 text-[#00796B] mx-auto" />
                            )}
                            <span className="absolute inset-x-0 bottom-0 bg-slate-900/75 text-white text-[9px] font-bold py-0.5 text-center">
                              {finalImgs.length > 1 ? `1/${finalImgs.length} Preview` : "Preview"}
                            </span>
                          </button>
                          <div>
                            <div className="font-bold text-[#0F172A] text-sm">{srv.name}</div>
                            {srv.description && (
                              <div className="text-xs text-[#475569] mt-0.5">
                                {srv.description}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-6 shrink-0">
                          <span className="font-extrabold text-[#0F172A] text-sm">
                            {srv.price > 0
                              ? `₹${Number(srv.price).toLocaleString("en-IN")}`
                              : "Quote"}
                          </span>
                          <span className="text-xs text-[#64748B] flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {srv.durationMinutes || 45} min
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#475569]">
                  Price on Request — submit your requirement on the right panel to receive a direct
                  quote from {data.businessName}.
                </div>
              )}
            </section>

            {/* About */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
              <h2 className="text-lg font-extrabold text-[#0F172A] mb-2">
                About {data.businessName}
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                {data.about ||
                  `${data.businessName} is a verified ${data.verticalName} partner in ${data.cityName}.`}
              </p>
            </section>

            {/* Reviews */}
            <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
              <h2 className="text-lg font-extrabold text-[#0F172A] mb-3">Customer Reviews</h2>
              {Array.isArray(data.reviews) && data.reviews.length > 0 ? (
                <div className="space-y-3">
                  {data.reviews.map((rev, i) => (
                    <div key={rev._id || i} className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{rev.reviewerName || "Customer"}</span>
                        <span className="text-xs font-bold text-[#D97706]">★ {rev.rating || 5}</span>
                      </div>
                      {rev.comment && <p className="text-xs text-[#475569] mt-1">{rev.comment}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#64748B]">
                  No reviews yet. Submit a request and review your experience after completion.
                </p>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN (5 cols): Sticky Appointment Booking Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-22">
            {confirmedBooking ? (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm text-center">
                <div className="w-14 h-14 rounded-full bg-[#E6F5F1] text-[#00796B] flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-extrabold text-[#0F172A]">Thank you!</h3>
                <p className="text-sm font-semibold text-[#1E293B] mt-1">
                  Request sent to {confirmedBooking.businessName}
                </p>
                <div className="inline-flex items-center gap-1.5 bg-[#FFFBEB] text-[#B45309] text-xs font-bold px-3 py-1 rounded-full mt-3">
                  <Clock className="w-3.5 h-3.5" /> Awaiting confirmation
                </div>
                <div className="mt-4 p-3 rounded-xl bg-[#E6F5F1] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F172A]">Reference No.</span>
                  <span className="text-sm font-extrabold text-[#00796B]">
                    {confirmedBooking.referenceNo}
                  </span>
                </div>
                <div className="mt-4 text-left text-xs space-y-2 border-t border-[#E2E8F0] pt-4">
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Date & Time</span>
                    <span className="font-bold">
                      {confirmedBooking.appointmentDate} • {confirmedBooking.appointmentTime}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Estimated Total</span>
                    <span className="font-bold">
                      {confirmedBooking.estimatedTotal > 0
                        ? `₹${Number(confirmedBooking.estimatedTotal).toLocaleString("en-IN")}`
                        : "Price on Request"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="mt-5 w-full py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-bold hover:bg-[#F8FAFC]"
                >
                  Book Another Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleBookSubmit}
                className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-sm space-y-3"
              >
                <div>
                  <h2 className="text-xl font-extrabold text-[#0F172A]">
                    Request an appointment
                  </h2>
                  <p className="text-xs text-[#00796B] font-semibold mt-1">
                    Business Hrs: {(data.operatingHours?.match(/(\d{1,2}:\d{2}\s*(?:AM|PM))/gi)?.slice(0, 2).join(" - ")) || "9:00 AM - 8:00 PM"} • Min. 2 hrs advance
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1.5">Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      min={new Date().toISOString().slice(0, 10)}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold focus:outline-none focus:border-[#00796B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1.5">Time</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(slots.length > 0
                      ? slots.slice(0, 9)
                      : [
                          { time: "10:00 AM", available: true },
                          { time: "11:00 AM", available: true },
                          { time: "12:00 PM", available: true },
                          { time: "2:00 PM", available: true },
                          { time: "4:30 PM", available: true },
                          { time: "6:30 PM", available: true },
                        ]
                    ).map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedTime(slot.time)}
                        className={`py-2 px-2 rounded-lg text-xs font-bold border transition ${
                          selectedTime === slot.time
                            ? "bg-[#00796B] text-white border-[#00796B]"
                            : slot.available
                            ? "bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#00796B]"
                            : "bg-[#F1F5F9] text-[#94A3B8] line-through cursor-not-allowed"
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">
                      Mobile *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit number"
                      className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">
                    Note (optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any specific preference..."
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
                  />
                </div>

                <div className="pt-2 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#0F172A]">
                      {data.segmentKey === "pg_hostels" || data.segmentKey === "elder_care"
                        ? "Indicative Monthly Rate"
                        : "Total"}
                    </span>
                    <span className="text-xl font-extrabold text-[#0F172A]">
                      {estimatedTotal > 0
                        ? `₹${Number(estimatedTotal).toLocaleString("en-IN")}${
                            data.segmentKey === "pg_hostels" || data.segmentKey === "elder_care"
                              ? "/month"
                              : ""
                          }`
                        : "Price on Request"}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">
                    {data.segmentKey === "pg_hostels" || data.segmentKey === "elder_care"
                      ? "Facility/Property visit booking is free (₹0). Monthly charges apply only upon admission/stay."
                      : "No online payment. You'll pay directly at the venue after confirmation."}
                  </p>
                </div>

                {error && <p className="text-xs font-semibold text-[#DC2626]">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#00796B] hover:bg-[#005B50] text-white font-bold text-sm transition disabled:opacity-60"
                >
                  {submitting ? "Sending Request..." : "Review & Send Request →"}
                </button>
              </form>
            )}
          </aside>
        </div>
      </main>

      {/* Service / Room Preview Modal */}
      {previewService && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full overflow-hidden shadow-xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0]">
              <h3 className="font-extrabold text-base text-[#0F172A]">{previewService.name}</h3>
              <button type="button" onClick={() => setPreviewService(null)} className="p-1">
                <X className="w-5 h-5 text-[#0F172A]" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              {previewService.previewImgs?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {previewService.previewImgs.map((u, idx) => (
                    <img key={idx} src={u} alt={`${previewService.name} ${idx + 1}`} className="w-full h-36 object-cover rounded-md border border-[#E2E8F0]" />
                  ))}
                </div>
              ) : (
                <div className="h-32 bg-[#E6F5F1] rounded-md flex items-center justify-center text-xs font-semibold text-[#00796B]">
                  No preview images uploaded
                </div>
              )}
              <p className="text-sm font-bold text-[#00796B]">
                {previewService.price > 0
                  ? `₹${Number(previewService.price).toLocaleString("en-IN")}${
                      data.segmentKey === "pg_hostels" || data.segmentKey === "elder_care" ? "/month" : ""
                    }`
                  : "Price on Request"}
              </p>
              {previewService.description && (
                <p className="text-xs text-[#475569]">{previewService.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 text-white p-2"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-4xl max-h-[85vh] overflow-y-auto">
            {gallery.map((g, i) => (
              <img key={i} src={g} alt={`Gallery ${i + 1}`} className="w-full rounded-xl object-cover" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
