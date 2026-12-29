import ResumeBookingClient from "./ResumeBookingClient";

export const metadata = {
  title: "Continue Your Booking | Doorstep Hub",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default async function ResumeBookingPage({ params }) {
  const resolved = await params;
  const token = String(resolved?.token || "").trim();
  return <ResumeBookingClient token={token} />;
}
