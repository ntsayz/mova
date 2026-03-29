import type { SegmentGeometryMap } from '$lib/types';
import routeGeometries from '$lib/data/route-geometries.json';

export async function getMaputoSegmentGeometries(_fetchFn?: typeof fetch): Promise<SegmentGeometryMap> {
	// Hackathon optimization: serve pre-cached geometry with 0 network latency.
	return routeGeometries as unknown as SegmentGeometryMap;
}
