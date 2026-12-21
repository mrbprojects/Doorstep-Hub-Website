import React from "react";
import ProfessionalListingDesktop from "@/components/professional/ProfessionalListingDesktop";

const META = {
  unisex_salons: {
    title: "Unisex Salons",
    subtitle: "Trusted hair, skin and beauty salons near you. Compare services and book with ₹0 online fee.",
  },
  pet_care: {
    title: "Pet Care & Salons",
    subtitle: "Verified pet grooming, bathing and boarding partners near you.",
  },
  religious_services: {
    title: "Religious Services & Pandits",
    subtitle: "Book experienced Vedic pandits for home puja, homa and rituals.",
  },
  pg_hostels: {
    title: "PG & Hostels",
    subtitle: "Verified boys, girls and co-living hostels with transparent monthly rent.",
  },
  elder_care: {
    title: "Old Age Homes & Elder Care",
    subtitle: "Compassionate senior living, nursing care and rehabilitation homes.",
  },
};

export default async function ExploreVerticalPage({ params, searchParams }) {
  const { verticalKey } = await params;
  const sp = await searchParams;
  const meta = META[verticalKey] || META.unisex_salons;
  return (
    <ProfessionalListingDesktop
      verticalKey={META[verticalKey] ? verticalKey : "unisex_salons"}
      title={meta.title}
      subtitle={meta.subtitle}
      initialCity={sp?.city || "Hyderabad"}
    />
  );
}
