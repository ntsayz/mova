export type Urgency = 'baixo' | 'médio' | 'alto' | 'crítico';

export interface SegmentMetrics {
	speed: number;
	congestion: number;
	delay: number;
}

export interface Segment {
	id: string;
	name: string;
	zone: string;
	routeWaypoints: [number, number][];
	metrics: SegmentMetrics;
}

export type SegmentGeometry = [number, number][];
export type SegmentGeometryMap = Partial<Record<string, SegmentGeometry>>;
