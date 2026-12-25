import { PRO_API_BASE } from '@/lib/proApiBase';

const GUEST_TOKEN_KEY = 'dhub_guest_token';
const PHONE_KEYS = [
  'dhub_last_salon_phone',
  'dhub_last_pet_phone',
  'dhub_last_religious_phone',
  'dhub_last_pg_phone',
  'dhub_last_elder_phone',
];

export function getProRequestHeaders(extra = {}) {
  const headers = { ...extra };
  if (typeof window !== 'undefined') {
    try {
      const authToken =
        localStorage.getItem('auth_token') ||
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('dhub_token') ||
        sessionStorage.getItem('auth_token_backup') ||
        '';
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const guestToken = localStorage.getItem(GUEST_TOKEN_KEY) || '';
      if (guestToken) headers['x-guest-token'] = guestToken;
    } catch {}
  }
  return headers;
}

export function saveGuestToken(guestToken) {
  if (!guestToken || typeof window === 'undefined') return;
  try {
    localStorage.setItem(GUEST_TOKEN_KEY, guestToken);
  } catch {}
}

export function clearProGuestSession() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(GUEST_TOKEN_KEY);
    for (const k of PHONE_KEYS) localStorage.removeItem(k);
  } catch {}
}

export async function requestGuestVerificationOtp(phone) {
  const res = await fetch(`${PRO_API_BASE}/public/professional/guest/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  });
  return res.json();
}

export async function verifyGuestVerificationOtp(phone, otp) {
  const res = await fetch(`${PRO_API_BASE}/public/professional/guest/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, otp }),
  });
  const json = await res.json();
  if (res.ok && json?.success && json?.guestToken) {
    saveGuestToken(json.guestToken);
  }
  return { ok: res.ok, ...json };
}
