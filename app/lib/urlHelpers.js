"use strict";

/**
 * Normalizes a human-readable display label (category, subcategory, service name)
 * before URL query-parameter encoding:
 * - Replaces CR, LF, TAB, and repeated whitespace with a single ASCII space
 * - Trims leading and trailing whitespace
 * - Preserves Unicode characters, apostrophes, and meaningful punctuation
 */
export function normalizeDisplayLabel(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
}

/**
 * Encodes a display label exactly once after whitespace/newline normalization.
 * Do NOT pass security tokens, payment parameters, or opaque IDs through this helper.
 */
export function encodeDisplayParam(value) {
    const normalized = normalizeDisplayLabel(value);
    if (!normalized) return '';
    return encodeURIComponent(normalized);
}

const DISPLAY_LABEL_KEYS = new Set(['name', 'category', 'sub', 'title', 'label']);

/**
 * Builds a clean URL path + query string using URLSearchParams, normalizing
 * display-label parameters while preserving opaque IDs, pagination, and filters.
 */
export function buildCleanQueryUrl(basePath, params = {}) {
    const searchParams = new URLSearchParams();
    for (const [key, rawVal] of Object.entries(params || {})) {
        if (rawVal === undefined || rawVal === null || rawVal === '') continue;
        const val = DISPLAY_LABEL_KEYS.has(key)
            ? normalizeDisplayLabel(rawVal)
            : String(rawVal).trim();
        if (val !== '') {
            searchParams.set(key, val);
        }
    }
    const qs = searchParams.toString();
    return qs ? `${basePath}?${qs}` : basePath;
}
