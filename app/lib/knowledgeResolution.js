"use strict";

import { API_BASE_URL } from '../config/env.js';

const DEFAULT_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 5 * 60 * 1000;
let kbCache = null;

export function clearKnowledgeResolutionCache() {
    kbCache = null;
}

/**
 * Checks whether a /knowledge/:slug article exists via the public knowledge-base API.
 * - Caches authoritative slug set for 5 minutes.
 * - Never returns authoritative 404 on upstream 5xx, timeout, or network failure.
 */
export async function checkKnowledgeArticleAvailability(rawSlug, fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS) {
    const slug = String(rawSlug || '').trim();
    if (!slug) {
        return { exists: false, authoritative: true, reason: 'empty_slug' };
    }

    if (fetchImpl === fetch && kbCache && Date.now() - kbCache.ts <= CACHE_TTL_MS) {
        return kbCache.slugs.has(slug)
            ? { exists: true, authoritative: true }
            : { exists: false, authoritative: true, reason: 'not_in_knowledge_base' };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetchImpl(`${API_BASE_URL}/app/applience-repairs-website/knowledge-base`, {
            method: 'GET',
            headers: { 'Accept': 'application/json' },
            signal: controller.signal,
            next: { revalidate: 3600 },
        });
        if (!res || !res.ok) {
            return { exists: true, authoritative: false, transientError: true, status: res?.status || 500 };
        }
        const payload = await res.json();
        if (!payload?.success || !Array.isArray(payload.data)) {
            return { exists: true, authoritative: false, transientError: true };
        }
        const slugs = new Set(payload.data.map((item) => String(item?.slug || '').trim()).filter(Boolean));
        if (fetchImpl === fetch) {
            kbCache = { slugs, ts: Date.now() };
        }
        return slugs.has(slug)
            ? { exists: true, authoritative: true }
            : { exists: false, authoritative: true, reason: 'not_in_knowledge_base' };
    } catch {
        return { exists: true, authoritative: false, transientError: true };
    } finally {
        clearTimeout(timer);
    }
}
