import React from "react";
import { redirect } from "next/navigation";
import PublicBusinessClient from "./PublicBusinessClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return {
    title: `${slug.replace(/-/g, " ")} | Doorstep Hub`,
    description: "Explore verified business details, services, pricing and send direct enquiries on Doorstep Hub.",
  };
}

export default async function PublicBusinessPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  let payload = null;
  try {
    const res = await fetch(
      `https://api.doorstephub.com/v1/dhubApi/service-provider/unified/public/b/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    );
    payload = await res.json();
  } catch {
    payload = { success: false };
  }

  if (payload?.redirectToCanonicalSlug && payload.redirectToCanonicalSlug !== slug) {
    redirect(`/b/${payload.redirectToCanonicalSlug}`);
  }

  return (
    <PublicBusinessClient
      slug={slug}
      initialPayload={payload}
      querySrc={sp?.src || ""}
      queryStyle={sp?.style || ""}
      queryAction={sp?.action || ""}
    />
  );
}
