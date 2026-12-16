"use client";

import React, { useEffect, useState } from "react";
import ElderCareFacilityClient from "./ElderCareFacilityClient";

import { PRO_API_BASE } from '@/lib/proApiBase';

const API_BASE = `${PRO_API_BASE}/public/b`;

export default function PublicBusinessClient({ slug, initialPayload, isPreviewMode = false, querySrc, queryStyle, queryAction }) {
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
  const [form, setForm] = useState({
    name: "",
    phone: "",
    preferredService: initialPayload?.data?.verticalCtas?.[0] || "General Enquiry",
    preferredContactTime: "Morning (9 AM - 12 PM)",
    requirements: "",
    consent: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [showEnquiry, setShowEnquiry] = useState(queryAction === "enquire" || queryAction === "visit");

  const track = (eventType) => {
    fetch(`${API_BASE}/${encodeURIComponent(slug)}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType,
        source: querySrc || "direct_link",
        qrStyle: queryStyle || null,
      }),
    }).catch(() => {});
  };

  useEffect(() => {
    if (!eligible) return;
    track(querySrc === "qr" ? "qr_scan" : "link_open");
    track("profile_view");
  }, [slug, eligible]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/enquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          enquirySource: querySrc === "qr" ? "Business QR" : querySrc === "visiting_card" ? "Digital Visiting Card" : "Direct Business Link",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Unable to submit enquiry");
      } else {
        setResult(json);
      }
    } catch {
      setError("Network error while submitting enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!initialPayload || !initialPayload.success) {
    return (
      <div style={{ maxWidth: 640, margin: "64px auto", padding: 24, textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#0F172A" }}>Business Profile Not Found</h1>
        <p style={{ color: "#475569", marginTop: 8 }}>The requested Doorstep Hub business link could not be found.</p>
      </div>
    );
  }

  if (!eligible) {
    return (
      <div style={{ maxWidth: 640, margin: "64px auto", padding: 28, borderRadius: 16, border: "1px solid #E2E8F0", background: "#FFFFFF", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ display: "inline-block", padding: "6px 14px", borderRadius: 999, background: "#FEF3C7", color: "#92400E", fontWeight: 600, fontSize: 13 }}>
          Verification In Progress
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#0F172A", marginTop: 14 }}>{data?.businessName || "Doorstep Hub Partner"}</h1>
        <p style={{ color: "#475569", marginTop: 8 }}>
          {initialPayload.message || "This business profile is undergoing verification and is not publicly listed yet."}
        </p>
      </div>
    );
  }

  return (
    <div style={{ background: "#F8FAFC", minHeight: "100vh", fontFamily: "system-ui, -apple-system, sans-serif", color: "#0F172A", paddingBottom: 60 }}>
      {/* Top Brand Bar */}
      <div style={{ background: "#0F766E", color: "#FFFFFF", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 700, fontSize: 16 }}>Doorstep Hub • Verified Business</span>
        <a
          href={data.urls?.playStoreUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => track("store_click")}
          style={{ background: "#FFFFFF", color: "#0F766E", padding: "6px 12px", borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: "none" }}
        >
          Get Customer App
        </a>
      </div>

      <div style={{ maxWidth: 920, margin: "24px auto", padding: "0 16px" }}>
        {/* Header Card */}
        <div style={{ background: "#FFFFFF", borderRadius: 18, overflow: "hidden", border: "1px solid #E2E8F0", boxShadow: "0 4px 20px rgba(15,23,42,0.05)" }}>
          {data.coverImage ? (
            <img src={data.coverImage} alt={data.businessName} style={{ width: "100%", height: 220, objectFit: "cover" }} />
          ) : (
            <div style={{ width: "100%", height: 140, background: "linear-gradient(135deg, #0F766E 0%, #0D9488 100%)" }} />
          )}
          <div style={{ padding: 24 }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
              <div>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#CCFBF1", color: "#0F766E", padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                  ✓ Verified {data.verticalName}
                </div>
                <h1 style={{ fontSize: 28, fontWeight: 800, marginTop: 10, marginBottom: 6 }}>{data.businessName}</h1>
                <p style={{ color: "#475569", fontSize: 15, margin: 0 }}>{data.address || `${data.cityName}, ${data.stateName}`}</p>
                <p style={{ color: "#64748B", fontSize: 13, marginTop: 6 }}>Hours: {data.operatingHours}</p>
              </div>
              {data.ratingSummary?.averageRating && (
                <div style={{ background: "#F0FDFA", border: "1px solid #99F6E4", borderRadius: 12, padding: "10px 16px", textAlign: "center" }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#0F766E" }}>★ {data.ratingSummary.averageRating}</div>
                  <div style={{ fontSize: 12, color: "#475569" }}>{data.ratingSummary.totalReviews} Reviews</div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
              <button
                onClick={() => setShowEnquiry(true)}
                style={{ background: "#0F766E", color: "#FFFFFF", border: "none", padding: "12px 20px", borderRadius: 10, fontWeight: 700, cursor: "pointer", fontSize: 14 }}
              >
                Enquire Now
              </button>
              {data.publicContact?.phone && (
                <a
                  href={`tel:${data.publicContact.phone}`}
                  onClick={() => track("call_click")}
                  style={{ background: "#F1F5F9", color: "#0F172A", padding: "12px 18px", borderRadius: 10, fontWeight: 600, textDecoration: "none", fontSize: 14 }}
                >
                  Call Business
                </a>
              )}
              {data.publicContact?.whatsapp && (
                <a
                  href={`https://wa.me/${data.publicContact.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track("whatsapp_click")}
                  style={{ background: "#DCFCE7", color: "#166534", padding: "12px 18px", borderRadius: 10, fontWeight: 600, textDecoration: "none", fontSize: 14 }}
                >
                  WhatsApp
                </a>
              )}
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(data.address || data.businessName)}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("direction_click")}
                style={{ background: "#F1F5F9", color: "#0F172A", padding: "12px 18px", borderRadius: 10, fontWeight: 600, textDecoration: "none", fontSize: 14 }}
              >
                Get Directions
              </a>
            </div>
          </div>
        </div>

        {/* Direct Enquiry Form */}
        {showEnquiry && (
          <div style={{ background: "#FFFFFF", borderRadius: 18, padding: 24, marginTop: 20, border: "2px solid #0F766E" }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Direct Enquiry to {data.businessName}</h2>
            <p style={{ fontSize: 13, color: "#64748B", marginBottom: 16 }}>
              Your enquiry goes directly to this verified business and is never shared with competitors.
            </p>
            {result ? (
              <div style={{ background: "#ECFDF5", border: "1px solid #6EE7B7", padding: 16, borderRadius: 12 }}>
                <div style={{ fontWeight: 700, color: "#065F46" }}>✓ Enquiry Submitted Successfully</div>
                <div style={{ fontSize: 14, color: "#047857", marginTop: 4 }}>
                  Reference: <strong>{result.enquiryNumber}</strong>. {result.message}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
                {error && <div style={{ color: "#B91C1C", fontSize: 13, fontWeight: 600 }}>{error}</div>}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  <input
                    required
                    placeholder="Your Full Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: "1px solid #CBD5E1" }}
                  />
                  <input
                    required
                    placeholder="10-Digit Mobile Number *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: "1px solid #CBD5E1" }}
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  <input
                    placeholder="Preferred Service"
                    value={form.preferredService}
                    onChange={(e) => setForm({ ...form, preferredService: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: "1px solid #CBD5E1" }}
                  />
                  <input
                    placeholder="Preferred Contact Time"
                    value={form.preferredContactTime}
                    onChange={(e) => setForm({ ...form, preferredContactTime: e.target.value })}
                    style={{ padding: 12, borderRadius: 10, border: "1px solid #CBD5E1" }}
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Additional requirements or visit preference..."
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  style={{ padding: 12, borderRadius: 10, border: "1px solid #CBD5E1" }}
                />
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#475569" }}>
                  <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
                  I consent to be contacted by {data.businessName} regarding this enquiry.
                </label>
                <button
                  disabled={submitting}
                  type="submit"
                  style={{ background: "#0F766E", color: "#FFFFFF", border: "none", padding: "12px 20px", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}
                >
                  {submitting ? "Submitting..." : "Submit Direct Enquiry"}
                </button>
              </form>
            )}
          </div>
        )}

        {/* About & Offers */}
        {data.about && (
          <div style={{ background: "#FFFFFF", borderRadius: 18, padding: 24, marginTop: 20, border: "1px solid #E2E8F0" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>About Us</h2>
            <p style={{ color: "#475569", lineHeight: 1.6, margin: 0 }}>{data.about}</p>
          </div>
        )}

        {Array.isArray(data.offers) && data.offers.length > 0 && (
          <div style={{ background: "#FFFFFF", borderRadius: 18, padding: 24, marginTop: 20, border: "1px solid #E2E8F0" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Active Facility Offers</h2>
            <div style={{ display: "grid", gap: 12 }}>
              {data.offers.map((o) => (
                <div key={o._id} style={{ padding: 14, borderRadius: 12, background: "#F0FDFA", border: "1px solid #99F6E4" }}>
                  <div style={{ fontWeight: 700, color: "#0F766E" }}>
                    {o.title} {o.discountPercent > 0 ? `(${o.discountPercent}% OFF)` : ""}
                  </div>
                  {o.description && <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>{o.description}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rooms / Services */}
        {Array.isArray(data.rooms) && data.rooms.length > 0 && (
          <div style={{ background: "#FFFFFF", borderRadius: 18, padding: 24, marginTop: 20, border: "1px solid #E2E8F0" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Accommodation & Pricing</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
              {data.rooms.map((rm, idx) => (
                <div key={idx} style={{ border: "1px solid #E2E8F0", borderRadius: 12, padding: 14 }}>
                  <div style={{ fontWeight: 700 }}>{rm.roomName} ({rm.roomType})</div>
                  <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>
                    {rm.ac ? "AC" : "Non-AC"} • {rm.attachedBathroom ? "Attached Bath" : "Shared Bath"}
                  </div>
                  {rm.offerPrice > 0 && (
                    <div style={{ marginTop: 8, fontWeight: 700, color: "#0F766E" }}>
                      ₹{rm.offerPrice.toLocaleString("en-IN")} / {rm.billingUnit === "per_day" ? "day" : "month"}
                      {rm.discountPercent > 0 && (
                        <span style={{ marginLeft: 8, fontSize: 12, color: "#15803D" }}>{rm.discountPercent}% OFF</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
