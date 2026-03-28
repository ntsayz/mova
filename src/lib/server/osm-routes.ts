import { MAPUTO_SEGMENTS } from '$lib/data/maputo-network';
import type { Segment, SegmentGeometry, SegmentGeometryMap } from '$lib/types';

const CACHE_TTL_MS = 1000 * 60 * 60 * 6;
const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';
const OSRM_QUERY = new URLSearchParams({
	overview: 'full',
	geometries: 'geojson',
	continue_straight: 'true',
	steps: 'false'
});

let cachedAt = 0;
let cachedGeometries: SegmentGeometryMap | null = null;
let pendingGeometries: Promise<SegmentGeometryMap> | null = null;

export async function getMaputoSegmentGeometries(fetchFn: typeof fetch): Promise<SegmentGeometryMap> {
	if (cachedGeometries && Date.now() - cachedAt < CACHE_TTL_MS) {
		return cachedGeometries;
	}

	if (!pendingGeometries) {
		pendingGeometries = loadMaputoSegmentGeometries(fetchFn);
	}

	try {
		return await pendingGeometries;
	} finally {
		pendingGeometries = null;
	}
}

async function loadMaputoSegmentGeometries(fetchFn: typeof fetch): Promise<SegmentGeometryMap> {
	const entries = await Promise.all(
		MAPUTO_SEGMENTS.map(async (segment) => [
			segment.id,
			await fetchRouteGeometry(fetchFn, segment)
		] as const)
	);
	const geometries = Object.fromEntries(
		entries.filter((entry): entry is [string, SegmentGeometry] => entry[1] !== null)
	) as SegmentGeometryMap;
	const hasFullCoverage = entries.every(([, geometry]) => geometry !== null);

	if (hasFullCoverage) {
		cachedGeometries = geometries;
		cachedAt = Date.now();
	}

	return geometries;
}

async function fetchRouteGeometry(
	fetchFn: typeof fetch,
	segment: Segment
): Promise<SegmentGeometry | null> {
	const url = buildOsrmRouteUrl(segment);

	try {
		const response = await fetchFn(url, {
			headers: {
				accept: 'application/json'
			}
		});

		if (!response.ok) {
			throw new Error(`OSRM responded with ${response.status}`);
		}

		const payload = await response.json();
		const geometry = payload?.routes?.[0]?.geometry?.coordinates;

		if (!Array.isArray(geometry) || geometry.length < 2) {
			throw new Error(`No route geometry for ${segment.id}`);
		}

		return geometry.map(([lng, lat]: [number, number]) => [lat, lng] as [number, number]);
	} catch {
		return null;
	}
}

function buildOsrmRouteUrl(segment: Segment) {
	const coordinates = segment.routeWaypoints.map(([lat, lng]) => `${lng},${lat}`).join(';');
	return `${OSRM_BASE_URL}/${coordinates}?${OSRM_QUERY.toString()}`;
}
