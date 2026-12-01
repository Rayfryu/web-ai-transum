export interface RealtimeRouteGeometry {
  coordinates: [number, number][];
  distanceMeters: number;
  durationSeconds: number;
  isRealtimeSnapped: boolean;
}

export interface GeocodedPlace {
  coord: [number, number];
  displayName: string;
}

const routeGeometryCache = new Map<string, RealtimeRouteGeometry>();
const geocodeCache = new Map<string, GeocodedPlace | null>();

function buildRouteCacheKey(
  waypoints: [number, number][],
  profile: 'driving' | 'foot'
): string {
  const rounded = waypoints
    .map(([lat, lng]) => `${lat.toFixed(5)},${lng.toFixed(5)}`)
    .join('|');
  return `${profile}:${rounded}`;
}

/**
 * Fetches real-time road-snapped polyline coordinates from OSRM (OpenStreetMap road network).
 * Ensures route lines follow actual curves, intersections, roundabouts, and flyovers.
 */
export async function fetchRealtimeRoadRoute(
  waypoints: [number, number][],
  profile: 'driving' | 'foot' = 'driving'
): Promise<RealtimeRouteGeometry> {
  // Deduplicate adjacent nearly-identical waypoints
  const cleanWaypoints: [number, number][] = [];
  for (const pt of waypoints) {
    const prev = cleanWaypoints[cleanWaypoints.length - 1];
    if (
      !prev ||
      Math.abs(prev[0] - pt[0]) > 0.00015 ||
      Math.abs(prev[1] - pt[1]) > 0.00015
    ) {
      cleanWaypoints.push(pt);
    }
  }

  if (cleanWaypoints.length < 2) {
    return {
      coordinates: cleanWaypoints,
      distanceMeters: 0,
      durationSeconds: 0,
      isRealtimeSnapped: false,
    };
  }

  const cacheKey = buildRouteCacheKey(cleanWaypoints, profile);
  const cached = routeGeometryCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const osrmCoords = cleanWaypoints
    .map(([lat, lng]) => `${lng.toFixed(6)},${lat.toFixed(6)}`)
    .join(';');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const url = `https://router.project-osrm.org/route/v1/${profile}/${osrmCoords}?overview=full&geometries=geojson&steps=false`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`OSRM HTTP ${response.status}`);
    }

    const data = await response.json();
    const route = data?.routes?.[0];
    const rawCoords: [number, number][] | undefined = route?.geometry?.coordinates;

    if (!Array.isArray(rawCoords) || rawCoords.length < 2) {
      throw new Error('OSRM returned empty geometry');
    }

    const latLngCoords: [number, number][] = rawCoords.map(([lng, lat]) => [
      lat,
      lng,
    ]);

    const result: RealtimeRouteGeometry = {
      coordinates: latLngCoords,
      distanceMeters: typeof route.distance === 'number' ? route.distance : 0,
      durationSeconds: typeof route.duration === 'number' ? route.duration : 0,
      isRealtimeSnapped: true,
    };

    routeGeometryCache.set(cacheKey, result);
    return result;
  } catch {
    clearTimeout(timeoutId);
    return {
      coordinates: cleanWaypoints,
      distanceMeters: 0,
      durationSeconds: 0,
      isRealtimeSnapped: false,
    };
  }
}

/**
 * Resolves any real-world street, school, mall, or landmark in Jabodetabek
 * using OpenStreetMap Nominatim real-time geocoding.
 */
export async function geocodeJabodetabekPlace(
  query: string
): Promise<GeocodedPlace | null> {
  const normalized = query.trim();
  if (!normalized) return null;

  const cacheKey = normalized.toLowerCase();
  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey) || null;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  try {
    // Bounded to Greater Jakarta (Jabodetabek)
    const boundedUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&viewbox=106.45,-5.95,107.25,-6.72&bounded=1&q=${encodeURIComponent(
      normalized
    )}`;
    const res = await fetch(boundedUrl, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`Nominatim HTTP ${res.status}`);
    }

    const results = await res.json();
    if (Array.isArray(results) && results.length > 0) {
      const top = results[0];
      const lat = parseFloat(top.lat);
      const lng = parseFloat(top.lon);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        const place: GeocodedPlace = {
          coord: [lat, lng],
          displayName: top.display_name || normalized,
        };
        geocodeCache.set(cacheKey, place);
        return place;
      }
    }

    geocodeCache.set(cacheKey, null);
    return null;
  } catch {
    clearTimeout(timeoutId);
    return null;
  }
}

import type { TransitRoute } from '../types/transit';

export function parseDurationMinutes(durationStr: string): number {
  if (!durationStr) return 25;
  const minuteMatch = durationStr.match(/(\d+)\s*(?:mnt|menit)/i);
  if (minuteMatch) {
    const mins = parseInt(minuteMatch[1], 10);
    return Number.isNaN(mins) || mins <= 0 ? 25 : mins;
  }
  const match = durationStr.match(/(\d+)/);
  if (!match) return 25;
  const mins = parseInt(match[1], 10);
  return Number.isNaN(mins) || mins <= 0 ? 25 : mins;
}

export function extractStepMinutes(durationOrDistance: string | undefined): number {
  if (!durationOrDistance) return 0;
  const minuteMatch = durationOrDistance.match(/(\d+)\s*(?:mnt|menit)/i);
  if (!minuteMatch) return 0;
  const mins = parseInt(minuteMatch[1], 10);
  return Number.isNaN(mins) || mins < 0 ? 0 : mins;
}

const UPPERCASE_TOKENS = new Set([
  'KRL',
  'MRT',
  'LRT',
  'TJ',
  'PGC',
  'BNN',
  'CSW',
  'ASEAN',
  'BNI',
  'HI',
  'UI',
  'DKI',
  'BCA',
  'TMII',
  'UKI',
  'BKN',
  'SMAN',
  'SMKN',
  'SMPN',
  'RSUD',
  'RS',
]);

export function formatPlaceNameTitleCase(raw: string): string {
  try {
    const trimmed = (raw || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) return '';

    return trimmed
      .split(' ')
      .map((word) => {
        if (!word) return word;
        const bare = word.replace(/[().,/]/g, '').toUpperCase();
        if (UPPERCASE_TOKENS.has(bare)) {
          return word.toUpperCase();
        }
        if (/^jak-?\d+[a-z]*$/i.test(bare)) {
          const normalized = bare.startsWith('JAK-') ? bare : bare.replace(/^JAK/i, 'JAK-');
          return word.toUpperCase().replace(/^JAK-?\d+[A-Z]*/i, normalized);
        }
        if (/^(jl\.?|stn\.?)$/i.test(word)) {
          const lower = word.toLowerCase();
          return lower.charAt(0).toUpperCase() + lower.slice(1);
        }
        // Handle hyphenated words like "Jakarta-Bekasi" or "Alun-Alun"
        if (word.includes('-')) {
          return word
            .split('-')
            .map((part) =>
              part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : part
            )
            .join('-');
        }
        // Preserve already mixed-case brand tokens (e.g. Jabodebek, TransJakarta, JakLingko)
        if (/[A-Z]/.test(word.slice(1)) && /[a-z]/.test(word)) {
          return word.charAt(0).toUpperCase() + word.slice(1);
        }
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');
  } catch {
    return (raw || '').trim();
  }
}

function normalizePlaceCore(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/\b(stasiun|stn\.?|halte|terminal|rusun|jalan|jl\.?)\b/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export function dedupeParentheticalName(text: string): string {
  try {
    if (!text) return '';
    return text.replace(/([A-Za-z0-9.\-/\s]{3,}?)\s*\(([^()]+)\)/g, (full, before, inside) => {
      const beforeCore = normalizePlaceCore(before);
      const insideCore = normalizePlaceCore(inside);
      if (!beforeCore || !insideCore) return full;
      if (
        beforeCore === insideCore ||
        beforeCore.endsWith(insideCore) ||
        insideCore.endsWith(beforeCore)
      ) {
        return before.trim();
      }
      return full;
    });
  } catch {
    return text || '';
  }
}

export function formatHubLabel(hubName: string, pointName: string): string {
  const cleanHub = dedupeParentheticalName((hubName || '').trim());
  const cleanPoint = dedupeParentheticalName((pointName || '').trim());
  if (!cleanPoint) return cleanHub;
  if (!cleanHub) return cleanPoint;

  const hubCore = normalizePlaceCore(cleanHub);
  const pointCore = normalizePlaceCore(cleanPoint);
  if (
    hubCore === pointCore ||
    hubCore.includes(pointCore) ||
    pointCore.includes(hubCore)
  ) {
    return cleanPoint;
  }
  return `${cleanHub} (${cleanPoint})`;
}

/**
 * Guarantees that route.totalDuration & route.durationMinutes always equal
 * the exact sum of minutes across all steps in route.steps.
 */
export function synchronizeRouteDuration(
  route: TransitRoute,
  targetMinutes?: number
): TransitRoute {
  try {
    const cleanOrigin = dedupeParentheticalName(
      formatPlaceNameTitleCase(route.origin || 'Titik Asal')
    );
    const cleanDest = dedupeParentheticalName(
      formatPlaceNameTitleCase(route.destination || 'Titik Tujuan')
    );

    let steps = (route.steps || []).map((step, idx) => ({
      ...step,
      stepNumber: idx + 1,
      stationName: dedupeParentheticalName(step.stationName || ''),
      instruction: dedupeParentheticalName(step.instruction || ''),
      detail: dedupeParentheticalName(step.detail || ''),
    }));

    const currentSum = steps.reduce(
      (acc, s) => acc + extractStepMinutes(s.durationOrDistance),
      0
    );

    if (
      typeof targetMinutes === 'number' &&
      targetMinutes > 0 &&
      steps.length > 0 &&
      currentSum !== targetMinutes
    ) {
      const timedIndices = steps
        .map((s, idx) => ({
          idx,
          mins: extractStepMinutes(s.durationOrDistance),
        }))
        .filter((x) => x.mins > 0);

      if (timedIndices.length > 0 && currentSum > 0) {
        let allocated = 0;
        const scaled = timedIndices.map((item, i) => {
          if (i === timedIndices.length - 1) {
            return {
              idx: item.idx,
              mins: Math.max(1, targetMinutes - allocated),
            };
          }
          const part = Math.max(
            1,
            Math.round((item.mins / currentSum) * targetMinutes)
          );
          allocated += part;
          return { idx: item.idx, mins: part };
        });

        steps = steps.map((s, idx) => {
          const hit = scaled.find((x) => x.idx === idx);
          if (!hit) return s;
          const updatedLabel = /(\d+)\s*(?:mnt|menit)/i.test(s.durationOrDistance)
            ? s.durationOrDistance.replace(/(\d+)\s*(?:mnt|menit)/i, `${hit.mins} mnt`)
            : `${hit.mins} mnt`;
          return { ...s, durationOrDistance: updatedLabel };
        });
      } else {
        const lastIdx = steps.length - 1;
        steps[lastIdx] = {
          ...steps[lastIdx],
          durationOrDistance: `${Math.max(1, targetMinutes)} mnt`,
        };
      }
    }

    let finalMinutes = steps.reduce(
      (acc, s) => acc + extractStepMinutes(s.durationOrDistance),
      0
    );

    if (finalMinutes <= 0) {
      const fallbackMins =
        typeof targetMinutes === 'number' && targetMinutes > 0
          ? targetMinutes
          : route.durationMinutes && route.durationMinutes > 0
          ? route.durationMinutes
          : parseDurationMinutes(route.totalDuration);

      if (steps.length > 0) {
        const idx = steps.length > 1 ? 1 : 0;
        steps[idx] = {
          ...steps[idx],
          durationOrDistance: `${fallbackMins} mnt`,
        };
      }
      finalMinutes = fallbackMins;
    }

    const totalDuration = `${finalMinutes} Menit`;

    return {
      ...route,
      origin: cleanOrigin,
      destination: cleanDest,
      corridorName: dedupeParentheticalName(route.corridorName || ''),
      durationMinutes: finalMinutes,
      totalDuration,
      steps,
    };
  } catch {
    return route;
  }
}

export function formatJakartaTimeWib(date: Date, withSeconds = false): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      ...(withSeconds ? { second: '2-digit' } : {}),
      hour12: false,
    }).format(date);
    return `${formatted} WIB`;
  } catch {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return withSeconds ? `${h}:${m}:${s} WIB` : `${h}:${m} WIB`;
  }
}

export function computeDynamicEtaWib(
  totalDuration: string,
  now: Date,
  simProgressRatio = 0
): string {
  const totalMins = parseDurationMinutes(totalDuration);
  const clampedRatio = Math.min(1, Math.max(0, simProgressRatio));
  const remainingMins = Math.max(1, Math.round(totalMins * (1 - clampedRatio)));
  const arrivalDate = new Date(now.getTime() + remainingMins * 60_000);
  return formatJakartaTimeWib(arrivalDate, false);
}
