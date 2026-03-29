export type Urgency = 'low' | 'moderate' | 'high' | 'critical';
export type SignalSource = 'automated' | 'crowdsourced' | 'operator';
export type Audience = 'b2g' | 'b2b';
export type StopStatus = 'confirmed' | 'dynamic' | 'interchange';
export type IncidentSeverity = 'advisory' | 'disruption' | 'critical';

export interface SegmentMetrics {
	speed: number;
	congestion: number;
	delay: number;
	liveVehicles: number;
	stopCoverage: number;
}

export interface SignalMix {
	automated: number;
	crowdsourced: number;
	operator: number;
}

export interface DataQuality {
	confidence: number;
	freshnessMinutes: number;
}

export interface Segment {
	id: string;
	name: string;
	zone: string;
	description: string;
	serviceProfile: string;
	routeWaypoints: [number, number][];
	metrics: SegmentMetrics;
	signalMix: SignalMix;
	dataQuality: DataQuality;
	targetAudiences: Audience[];
	planningUseCases: string[];
}

export interface Stop {
	id: string;
	name: string;
	coordinates: [number, number];
	status: StopStatus;
	confidence: number;
	note: string;
	segmentIds: string[];
}

export interface Incident {
	id: string;
	title: string;
	coordinates: [number, number];
	severity: IncidentSeverity;
	source: SignalSource;
	reportedMinutesAgo: number;
	summary: string;
	segmentIds: string[];
}

export interface CongestionZone {
	id: string;
	coordinates: [number, number];
	radius: number; // Radius in meters
	intensity: 'heavy' | 'moderate';
}

export interface LiveVehicle {
	id: string;
	coordinates: [number, number];
	segmentId: string;
	heading?: number;
}

export interface SourceChannel {
	id: SignalSource;
	label: string;
	description: string;
}

export interface StrategyPriority {
	audience: Audience;
	title: string;
	description: string;
}

export interface PlatformUseCase {
	id: string;
	title: string;
	description: string;
}

export interface PlatformModel {
	name: string;
	strapline: string;
	summary: string;
	sourceChannels: SourceChannel[];
	priorities: StrategyPriority[];
	useCases: PlatformUseCase[];
}

export interface NetworkSnapshot {
	corridorCount: number;
	mappedStopCount: number;
	dynamicStopCount: number;
	liveVehicleCount: number;
	activeIncidentCount: number;
	crowdSignalCount: number;
	averageConfidence: number;
}

export type SegmentGeometry = [number, number][];
export type SegmentGeometryMap = Partial<Record<string, SegmentGeometry>>;
