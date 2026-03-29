import type { SegmentGeometryMap } from '$lib/types';
import routeGeometries from '$lib/data/route-geometries.json';

export async function getMaputoSegmentGeometries(): Promise<SegmentGeometryMap> {
	// For Hackathon optimizations, we bypass the external OSRM fetching
	// and serve the pre-calculated geometry directly with 0 network latency.
	return routeGeometries as unknown as SegmentGeometryMap;
}
