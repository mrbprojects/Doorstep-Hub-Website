"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.doorstephub.com").replace(/\/$/, "");

export default function ResumeBookingClient({ token }) {
  const [state, setState] = useState("loading");
  const [lead, setLead] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    if (!token || token.length < 10) {
      setState("invalid");
      setErrorMsg("This booking link is incomplete or invalid.");
      return;
    }
    fetch(`${API_BASE}/v1/dhubApi/web/leads/resume/${encodeURIComponent(token)}`, {
      method: "GET",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok || !json?.success) {
          setState("expired");
          setErrorMsg(json?.message || "This recovery link has expired or is no longer valid.");
          return;
        }
        const data = json.data || {};
        if (data.status === "converted" || data.bookingId) {
          setLead(data);
          setState("converted");
          return;
        }
        setLead(data);
        setState("ready");
      })
      .catch(() => {
        if (!active) return;
        setState("error");
        setErrorMsg("We could not verify your booking link right now. Please try again.");
      });
    return () => {
      active = false;
    };
  }, [token]);

  const targetPath = (() => {
    const v = String(lead?.vertical || "services").toLowerCase();
    const map = {
      appliances: "/services/booking",
      services: "/services/booking",
      "spa-salon": "/spa-salon/booking/address",
      pghostels: "/pghostels/booking/address",
      religious: "/religious-services/booking/address",
      authorised: "/book-now",
    };
    return map[v] || "/services/booking";
  })();

  return (
    <main style={{ minHeight: "70vh", background: "#F5F7FA", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 16px" }}>
      <div style={{ maxWidth: 520, width: "100%", background: "#FFFFFF", border: "1px solid #DDE4EC", borderTop: "4px solid #037166", borderRadius: 12, padding: 28, boxShadow: "0 4px 16px rgba(16,46,44,0.06)" }}>
        <h1 style={{ margin: "0 0 8px", fontSize: 22, color: "#102E2C" }}>Doorstep Hub</h1>
        {state === "loading" && (
          <p style={{ color: "#475569", margin: "12px 0 0" }}>Securely verifying your booking continuation link…</p>
        )}
        {state === "ready" && (
          <>
            <p style={{ color: "#037166", fontWeight: 600, margin: "4px 0 12px" }}>Ready to continue your request</p>
            <div style={{ background: "#E7F6F3", borderRadius: 8, padding: 14, marginBottom: 18, fontSize: 14, color: "#102E2C" }}>
              {lead?.serviceName ? <div><strong>Service:</strong> {lead.serviceName}</div> : null}
              {lead?.categoryName ? <div><strong>Category:</strong> {lead.categoryName}</div> : null}
              {lead?.city ? <div><strong>City:</strong> {lead.city}</div> : null}
              <div style={{ marginTop: 8, fontSize: 12, color: "#475569" }}>
                Current pricing, offers, and slot availability will be revalidated before you confirm. No booking or payment is created automatically.
              </div>
            </div>
            <Link href={targetPath} style={{ display: "inline-block", background: "#037166", color: "#FFFFFF", textDecoration: "none", padding: "10px 20px", borderRadius: 8, fontWeight: 600 }}>
              Continue Booking
            </Link>
          </>
        )}
        {state === "converted" && (
          <>
            <p style={{ color: "#037166", fontWeight: 600, margin: "8px 0" }}>This booking has already been completed.</p>
            <p style={{ color: "#475569", fontSize: 14, marginBottom: 16 }}>
              Please sign in to view your booking status and details securely.
            </p>
            <Link href="/" style={{ display: "inline-block", background: "#102E2C", color: "#FFFFFF", textDecoration: "none", padding: "10px 18px", borderRadius: 8, fontWeight: 600 }}>
              Go to Home
            </Link>
          </>
        )}
        {(state === "expired" || state === "invalid" || state === "error") && (
          <>
            <p style={{ color: "#991B1B", fontWeight: 600, margin: "8px 0" }}>Link Unavailable</p>
            <p style={{ color: "#475569", fontSize: 14, marginBottom: 16 }}>{errorMsg}</p>
            <Link href="/appliances" style={{ display: "inline-block", background: "#037166", color: "#FFFFFF", textDecoration: "none", padding: "10px 18px", borderRadius: 8, fontWeight: 600 }}>
              Start a New Booking
            </Link>
          </>
        )}
        <p style={{ marginTop: 22, fontSize: 12, color: "#64748B", borderTop: "1px solid #E2E8F0", paddingTop: 12 }}>
          Need help? Call Doorstep Hub Support at <strong>8886688666</strong>.
        </p>
      </div>
    </main>
  );
}
