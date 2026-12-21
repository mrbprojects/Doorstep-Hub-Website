"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Search, ShieldCheck, Star } from "lucide-react";
import { PRO_API_BASE } from "@/lib/proApiBase";

export default function ProfessionalListingDesktop({
  verticalKey = "unisex_salons",
  title = "Unisex Salons",
  subtitle = "Trusted partners near you. Compare services, prices and reviews.",
  initialCity = "Hyderabad",
}) {
  const [city, setCity] = useState(initialCity);
  const [search, setSearch] = useState("");
  const [minRating, setMinRating] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("nearby");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (city.trim()) qs.set("city", city.trim());
      if (search.trim()) qs.set("search", search.trim());
      if (minRating) qs.set("minRating", minRating);
      if (maxPrice) qs.set("maxPrice", maxPrice);
      if (sortBy) qs.set("sort", sortBy);
      const res = await fetch(
        `${PRO_API_BASE}/public/professional/marketplace/${encodeURIComponent(
          verticalKey
        )}?${qs.toString()}`
      );
      const json = await res.json();
      setData(json?.data || null);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [verticalKey, city, search, minRating, maxPrice, sortBy]);

  useEffect(() => {
    loadMarketplace();
  }, [loadMarketplace]);

  const businesses = data?.businesses || [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Header + Search */}
      <div className="bg-white border-b border-[#E2E8F0] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="flex items-center gap-2 bg-[#E6F5F1] text-[#00796B] px-3.5 py-2.5 rounded-xl font-bold text-sm">
            <MapPin className="w-4 h-4" />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent focus:outline-none w-32"
              placeholder="City"
            />
          </div>
          <div className="flex-1 flex items-center gap-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3.5 py-2">
            <Search className="w-4 h-4 text-[#64748B]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}, services or localities...`}
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
            <button
              type="button"
              onClick={loadMarketplace}
              className="px-4 py-1.5 rounded-lg bg-[#00796B] text-white text-xs font-bold"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-5 h-fit">
          <h3 className="text-base font-extrabold text-[#0F172A]">Refine results</h3>

          <div>
            <p className="text-xs font-bold text-[#334155] mb-2">Price range (starting from)</p>
            {[
              { label: "All prices", val: "" },
              { label: "Up to ₹499", val: "499" },
              { label: "Up to ₹999", val: "999" },
              { label: "Up to ₹2,500", val: "2500" },
            ].map((opt) => (
              <label key={opt.label} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                <input
                  type="radio"
                  name="maxPrice"
                  checked={maxPrice === opt.val}
                  onChange={() => setMaxPrice(opt.val)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          <div>
            <p className="text-xs font-bold text-[#334155] mb-2">Rating</p>
            {[
              { label: "All ratings", val: "" },
              { label: "4.5 ★ & above", val: "4.5" },
              { label: "4.0 ★ & above", val: "4.0" },
            ].map((opt) => (
              <label key={opt.label} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                <input
                  type="radio"
                  name="minRating"
                  checked={minRating === opt.val}
                  onChange={() => setMinRating(opt.val)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </aside>

        {/* Main Grid */}
        <section className="lg:col-span-9">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F172A]">
                Top {title} in {city}
              </h1>
              <p className="text-sm text-[#475569]">{subtitle}</p>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-semibold"
            >
              <option value="nearby">Sort by: Recommended</option>
              <option value="rating">Top Rated</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3].map((k) => (
                <div key={k} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : businesses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center">
              <p className="text-base font-bold text-[#0F172A]">
                No verified businesses found in {city}
              </p>
              <p className="text-sm text-[#475569] mt-1">
                Try clearing filters or selecting another city.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {businesses.map((biz) => (
                <div
                  key={biz._id}
                  className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                >
                  <div className="h-44 bg-[#E6F5F1] relative">
                    {biz.image ? (
                      <img
                        src={biz.image}
                        alt={biz.businessName}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                    {biz.isVerified && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#E6F5F1] text-[#00796B] text-[11px] font-bold px-2.5 py-1 rounded-full">
                        <ShieldCheck className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-extrabold text-base text-[#0F172A] truncate">
                        {biz.businessName}
                      </h2>
                      {biz.rating ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold bg-[#FFFBEB] px-2 py-0.5 rounded">
                          <Star className="w-3 h-3 text-[#D97706] fill-[#D97706]" />
                          {Number(biz.rating).toFixed(1)}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-[#475569] mt-1">
                      {biz.area ? `${biz.area}, ${biz.cityName}` : biz.cityName}
                    </p>
                    <div className="mt-3 bg-[#E6F5F1] text-[#00796B] text-xs font-bold px-3 py-1.5 rounded-lg">
                      {biz.startingPrice
                        ? `Services from ₹${Number(biz.startingPrice).toLocaleString("en-IN")}`
                        : "Price on Request"}
                    </div>
                    {Array.isArray(biz.popularServices) && biz.popularServices.length > 0 && (
                      <p className="text-xs text-[#475569] mt-2 truncate">
                        {biz.popularServices.join(" • ")}
                      </p>
                    )}
                    <Link
                      href={`/b/${encodeURIComponent(biz.publicSlug || biz._id)}`}
                      className="mt-auto pt-3 block"
                    >
                      <span className="block w-full text-center py-2.5 rounded-xl bg-[#00796B] hover:bg-[#005B50] text-white text-xs font-bold">
                        View services →
                      </span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
