export const PRO_API_BASE =
  (typeof window !== 'undefined' && window.location?.port === '3099'
    ? 'http://127.0.0.1:5059/v1/dhubApi/service-provider/unified'
    : null) ||
  process.env.NEXT_PUBLIC_PRO_API_BASE ||
  'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

const inFlightGetRequests = new Map();

/**
 * Shared fetch helper for Professional Partner & Customer Website calls:
 * - Deduplicates identical concurrent GET requests
 * - Handles HTTP 429 with a single Retry-After backoff
 */
export async function proFetchJson(pathOrUrl, options = {}) {
  const url = pathOrUrl.startsWith('http')
    ? pathOrUrl
    : `${PRO_API_BASE}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
  const method = (options.method || 'GET').toUpperCase();
  const authHeader = options.headers?.Authorization || options.headers?.authorization || '';
  const dedupeKey = method === 'GET' ? `${method}:${url}:${authHeader}` : null;

  const exec = async () => {
    const attempt = async () => {
      const res = await fetch(url, options);
      if (res.status === 429) {
        const retryAfterSec = Number(res.headers.get('Retry-After') || 0);
        const delayMs = retryAfterSec > 0 ? Math.min(retryAfterSec * 1000, 3000) : 1200;
        await new Promise((r) => setTimeout(r, delayMs));
        return fetch(url, options);
      }
      return res;
    };
    const finalRes = await attempt();
    const json = await finalRes.json().catch(() => null);
    return { ok: finalRes.ok, status: finalRes.status, json };
  };

  if (dedupeKey) {
    if (inFlightGetRequests.has(dedupeKey)) {
      return inFlightGetRequests.get(dedupeKey);
    }
    const p = exec().finally(() => inFlightGetRequests.delete(dedupeKey));
    inFlightGetRequests.set(dedupeKey, p);
    return p;
  }
  return exec();
}
