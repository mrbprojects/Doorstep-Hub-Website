import React from "react";
import { redirect } from "next/navigation";
import PublicBusinessClient from "./PublicBusinessClient";

export const dynamic = "force-dynamic";

import { PRO_API_BASE } from '@/lib/proApiBase';

const API_BASE = `${PRO_API_BASE}/public/b`;

function isAuthorizedPreview(sp) {
  const configuredKey = process.env.ELDER_CARE_PREVIEW_KEY;
  if (!configuredKey) return false;
  return sp?.preview === "demo" && String(sp?.previewKey || "") === configuredKey;
}

const SYNTHETIC_ANAND_VIHAR = {
  publicBusinessId: "DH-EC-ANAND-VIHAR-01",
  publicSlug: "anand-vihar-seniors-home-healthcare-center",
  segmentKey: "elder_care",
  verticalName: "Old Age Homes & Elder Care",
  verticalCtas: ["Enquire Now", "Schedule a Facility Visit"],
  businessName: "Anand Vihar Seniors Home & Healthcare Center (Preview)",
  categoryNames: ["Old Age Homes", "Assisted Living Homes", "Nursing & Medical Care Homes"],
  establishmentYear: 2018,
  coverImage: null,
  gallery: [],
  isVerified: true,
  about:
    "Anand Vihar Seniors Home & Healthcare Center provides residential accommodation and elderly care services with personal assistance, nursing supervision, medical support, physiotherapy and rehabilitation facilities. Designed as a private Phase 11C reference preview.",
  carePhilosophy: "Dignity, personal independence, compassionate care and active senior living.",
  languagesSupported: ["English", "Hindi", "Telugu"],
  shortTermStayAvailable: true,
  longTermStayAvailable: true,
  address: "Road No. 12, Banjara Hills, Hyderabad, Telangana 500034",
  area: "Banjara Hills",
  landmark: "Near Care Hospital",
  cityName: "Hyderabad",
  stateName: "Telangana",
  latitude: 17.4126,
  longitude: 78.4398,
  operatingHours: "9:00 AM – 7:00 PM",
  publicContact: { phone: null, whatsapp: null, email: null },
  startingPricing: {
    actualPrice: 30000,
    offerPrice: 24000,
    discountPercent: 20,
    customerSavings: 6000,
    billingUnit: "per_month",
    pricingScope: "per_bed",
    priceOnRequest: false,
  },
  groupedAmenities: [
    { title: "Single Room", group: "Accommodation", status: "Available" },
    { title: "Twin-Sharing Room", group: "Accommodation", status: "Available" },
    { title: "24/7 Security", group: "Safety and Security", status: "Available" },
    { title: "CCTV Surveillance", group: "Safety and Security", status: "Available" },
    { title: "Lift Facility", group: "Accessibility", status: "Available" },
    { title: "Wheelchair Friendly", group: "Accessibility", status: "Available" },
    { title: "Dedicated Medical Room", group: "Medical Facilities", status: "Available" },
    { title: "Oxygen Supply", group: "Medical Facilities", status: "Available" },
    { title: "Physiotherapy Equipment", group: "Physiotherapy", status: "Available" },
    { title: "Nutritious Meals", group: "Food and Nutrition", status: "Available" },
    { title: "Garden & Walking Area", group: "Recreation and Wellness", status: "Available" },
  ],
  careServices: ["Assisted Living", "24/7 Nursing Support", "Physiotherapy", "Post-Hospitalisation Recovery", "Dementia Support"],
  carePackages: [
    { name: "Assisted Living Care", description: "Daily personal assistance, nutritious meals, housekeeping and wellness monitoring.", price: 24000 },
    { name: "Post-Hospitalisation Recovery", description: "Short-term nursing supervision and physiotherapy support after discharge.", price: 28000 },
  ],
  healthcare: {
    nursing24x7: true,
    nursingHours: "24/7 Nursing Supervision",
    doctorVisitType: "Visiting Doctor",
    medicalRoom: true,
    healthMonitoring: true,
    physiotherapyEquipment: true,
    emergencyAssistance: true,
    oxygenAvailability: true,
    hospitalTransfer: true,
  },
  foodNutrition: {
    vegetarian: true,
    nonVegetarian: false,
    mealsPerDay: 4,
    specialDiet: true,
    feedingAssistance: true,
    diningFacilities: true,
  },
  visitingConfig: {
    visitingDays: "Monday – Sunday",
    visitingHours: "10:00 AM – 6:30 PM",
    appointmentDuration: "45 mins",
    visitorLimits: "Up to 3 family members per visit",
    familyVisitPolicy: "Families welcome during visiting hours with prior appointment.",
  },
  admissionPolicies: {
    acceptedAgeRequirements: "Senior Citizens (60+ years)",
    minimumStay: "Short-Term (15+ days) & Long-Term",
    admissionProcess: "Enquiry → Facility Visit → Care Assessment → Admission Confirmation",
    depositPolicy: "Refundable Security Deposit: ₹30,000",
    documentRequirements: ["Senior Citizen ID Proof", "Guardian Contact & ID", "Recent Medical Summary"],
  },
  rooms: [
    {
      roomId: "preview-single-ac",
      roomName: "Single AC Room",
      roomType: "Single",
      description: "Private air-conditioned room with attached accessible bathroom, nurse call bell and natural garden view.",
      ac: true,
      attachedBathroom: true,
      sharingCapacity: 1,
      accessibility: ["Wheelchair", "Grab Bars"],
      amenities: ["Nurse Call Bell", "Wardrobe", "Attached Bath"],
      actualPrice: 30000,
      offerPrice: 24000,
      discountPercent: 20,
      customerSavings: 6000,
      priceOnRequest: false,
      billingUnit: "per_month",
      pricingScope: "per_bed",
      photos: [],
      hasAvailability: true,
      availabilityLabel: "Available",
      pricingBreakdown: {
        recurring: { accommodation: "₹24,000", nursingAssistance: "Included", personalAssistance: "Included", food: "Included", laundry: "Included" },
        oneTime: { admissionFee: "₹5,000", registrationFee: "Not Disclosed" },
        refundable: { securityDeposit: "₹30,000" },
      },
    },
    {
      roomId: "preview-twin",
      roomName: "Twin Sharing AC Room",
      roomType: "Twin Sharing",
      description: "Spacious twin-sharing room with bedside storage, call bell and daily housekeeping.",
      ac: true,
      attachedBathroom: true,
      sharingCapacity: 2,
      accessibility: ["Wheelchair"],
      amenities: ["Nurse Call Bell", "Reading Lamp"],
      actualPrice: 24000,
      offerPrice: 19200,
      discountPercent: 20,
      customerSavings: 4800,
      priceOnRequest: false,
      billingUnit: "per_month",
      pricingScope: "per_bed",
      photos: [],
      hasAvailability: true,
      availabilityLabel: "Available",
      pricingBreakdown: {
        recurring: { accommodation: "₹19,200", nursingAssistance: "Included", personalAssistance: "Included", food: "Included", laundry: "Included" },
        oneTime: { admissionFee: "₹5,000", registrationFee: "Not Disclosed" },
        refundable: { securityDeposit: "₹25,000" },
      },
    },
    {
      roomId: "preview-triple",
      roomName: "Triple Sharing Room",
      roomType: "Triple Sharing",
      description: "Comfortable community-oriented triple sharing accommodation with attentive daily support.",
      ac: false,
      attachedBathroom: true,
      sharingCapacity: 3,
      accessibility: ["Handrails"],
      amenities: ["Nurse Call Bell", "Ventilated Windows"],
      actualPrice: 20000,
      offerPrice: 18000,
      discountPercent: 10,
      customerSavings: 2000,
      priceOnRequest: false,
      billingUnit: "per_month",
      pricingScope: "per_bed",
      photos: [],
      hasAvailability: true,
      availabilityLabel: "Available",
      pricingBreakdown: {
        recurring: { accommodation: "₹18,000", nursingAssistance: "Included", personalAssistance: "Included", food: "Included", laundry: "Included" },
        oneTime: { admissionFee: "₹5,000", registrationFee: "Not Disclosed" },
        refundable: { securityDeposit: "₹20,000" },
      },
    },
  ],
  ratingSummary: { averageRating: null, totalReviews: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
  reviews: [],
  faqs: [
    { q: "Can families visit before deciding on admission?", a: "Yes. You can schedule a guided facility visit directly with zero platform fee." },
    { q: "Does Doorstep Hub charge any booking commission?", a: "No. Doorstep Hub charges ₹0 customer platform fee and 0% booking commission." },
  ],
  similarFacilities: [],
};

async function fetchProfile(slug, src = "") {
  try {
    const qs = src ? `?src=${encodeURIComponent(src)}` : "";
    const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}${qs}`, { cache: "no-store" });
    return await res.json();
  } catch {
    return { success: false };
  }
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const preview = isAuthorizedPreview(sp);
  if (preview) {
    return {
      title: `Preview: ${slug.replace(/-/g, " ")} | Doorstep Hub`,
      robots: { index: false, follow: false },
    };
  }
  const payload = await fetchProfile(slug, sp?.src || "");
  if (!payload?.success || !payload?.eligible || !payload?.data) {
    return {
      title: `${slug.replace(/-/g, " ")} | Doorstep Hub`,
      robots: { index: false, follow: false },
    };
  }
  const d = payload.data;
  const canonicalSlug = d.publicSlug || slug;
  return {
    title: `${d.businessName}${d.cityName ? ` in ${d.cityName}` : ""} | ${d.verticalName || "Doorstep Hub"}`,
    description: (d.about || `Explore verified business details, accommodation, pricing and direct enquiry for ${d.businessName} on Doorstep Hub.`).slice(0, 155),
    alternates: {
      canonical: `https://doorstephub.com/b/${canonicalSlug}`,
    },
    openGraph: {
      title: `${d.businessName} | Doorstep Hub`,
      description: (d.about || `Connect directly with ${d.businessName} on Doorstep Hub.`).slice(0, 155),
      url: `https://doorstephub.com/b/${canonicalSlug}`,
      images: d.coverImage ? [{ url: d.coverImage }] : undefined,
      type: "website",
    },
  };
}

export default async function PublicBusinessPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const preview = isAuthorizedPreview(sp);
  let payload = await fetchProfile(slug, sp?.src || "");

  if (payload?.redirectToCanonicalSlug && payload.redirectToCanonicalSlug !== slug) {
    redirect(`/b/${payload.redirectToCanonicalSlug}`);
  }

  if (preview && (!payload?.eligible || !payload?.data) && slug === "anand-vihar-seniors-home-healthcare-center") {
    payload = {
      success: true,
      eligible: true,
      data: SYNTHETIC_ANAND_VIHAR,
    };
  }

  const d = payload?.data;
  const shouldEmitSchema = Boolean(payload?.success && payload?.eligible && d && !preview);
  const breadcrumbSchema = shouldEmitSchema
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doorstephub.com" },
          ...(d.segmentKey === "elder_care"
            ? [{ "@type": "ListItem", position: 2, name: "Old Age Homes & Elder Care", item: "https://doorstephub.com/old-age-homes-elder-care" }]
            : []),
          { "@type": "ListItem", position: d.segmentKey === "elder_care" ? 3 : 2, name: d.businessName, item: `https://doorstephub.com/b/${d.publicSlug || slug}` },
        ],
      }
    : null;

  const metaDesc = d
    ? (d.about || `Explore verified business details, pricing and direct enquiry for ${d.businessName} on Doorstep Hub.`).slice(0, 155)
    : "Explore verified local service providers on Doorstep Hub.";

  return (
    <>
      <meta name="description" content={metaDesc} />
      {breadcrumbSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      )}
      <PublicBusinessClient
        slug={slug}
        initialPayload={payload}
        isPreviewMode={preview}
        querySrc={sp?.src || ""}
        queryStyle={sp?.style || ""}
        queryAction={sp?.action || ""}
      />
    </>
  );
}
