export type Audience = 'b2c' | 'b2b' | 'b2g';
export type Urgency = 'low' | 'moderate' | 'high' | 'critical';
export type SignalSource = 'automated' | 'crowdsourced' | 'operator';
export type StopStatus = 'confirmed' | 'dynamic' | 'interchange';
export type IncidentSeverity = 'advisory' | 'disruption' | 'critical';
export type IncidentCategory = 'congestion' | 'flooding' | 'boarding' | 'safety' | 'access';
export type IncidentStatus = 'monitoring' | 'active';
export type TransitMode = 'chapa' | 'bus';

export interface CorridorMetrics {
	speed: number;
	congestion: number;
	delay: number;
	liveVehicles: number;
	stopCoverage: number;
	travelTimeMinutes: number;
	reliability: number;
	safetyScore: number;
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

export interface MobilityCorridor {
	id: string;
	name: string;
	zone: string;
	description: string;
	serviceProfile: string;
	routeWaypoints: [number, number][];
	metrics: CorridorMetrics;
	signalMix: SignalMix;
	dataQuality: DataQuality;
	targetAudiences: Audience[];
	peakWindows: string[];
	linkedTransitRouteIds: string[];
	planningUseCases: string[];
	audienceNotes: Record<Audience, string>;
}

export interface TransitStop {
	id: string;
	name: string;
	coordinates: [number, number];
	status: StopStatus;
	confidence: number;
	note: string;
	corridorIds: string[];
	transitRouteIds: string[];
}

export interface TransitRoute {
	id: string;
	code: string;
	name: string;
	mode: TransitMode;
	operator: string;
	corridorIds: string[];
	stopIds: string[];
	serviceWindow: string;
	headwayMinutes: [number, number];
	reliability: number;
	fareLabel: string;
}

export interface MobilityIncident {
	id: string;
	title: string;
	coordinates: [number, number];
	severity: IncidentSeverity;
	category: IncidentCategory;
	status: IncidentStatus;
	source: SignalSource;
	reportedMinutesAgo: number;
	summary: string;
	confidence: number;
	corridorIds: string[];
	audienceImpact: Partial<Record<Audience, string>>;
	responseGuidance: string;
}

export interface HotspotCluster {
	id: string;
	name: string;
	coordinates: [number, number];
	corridorIds: string[];
	pressureScore: number;
	primaryIssue: string;
	cityImpact: string;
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

export interface AudienceDashboard {
	audience: Audience;
	label: string;
	headline: string;
	summary: string;
	defaultCorridorId: string;
	focusIds: string[];
}

export interface Recommendation {
	id: string;
	audience: Audience;
	priority: Urgency;
	title: string;
	summary: string;
	trigger: string;
	actionLabel: string;
	rationale: string;
	corridorIds: string[];
	incidentIds: string[];
}

export interface JourneyOption {
	id: string;
	title: string;
	modeMix: string;
	departureWindow: string;
	estimatedTravelMinutes: number;
	reliability: number;
	safety: number;
	costMzn: number;
	corridorIds: string[];
	recommendationLabel: string;
	summary: string;
}

export interface CommuterScenario {
	id: string;
	persona: string;
	title: string;
	origin: string;
	destination: string;
	recurringNeed: string;
	recommendedDeparture: string;
	options: JourneyOption[];
}

export interface FleetOperation {
	id: string;
	name: string;
	sector: string;
	vehicleCount: number;
	activeMissions: number;
	etaRisk: number;
	costExposureMzn: number;
	corridorIds: string[];
	primaryGoal: string;
	status: string;
}

export interface GovernmentWorkflow {
	id: string;
	title: string;
	owner: string;
	responseWindow: string;
	objective: string;
	nextAction: string;
	corridorIds: string[];
	incidentIds: string[];
}

export interface CityOperationsSnapshot {
	controlRoomStatus: string;
	averageResponseMinutes: number;
	corridorsUnderWatch: number;
	openHotspots: number;
	planningFocus: string;
}

export interface KeyMetric {
	label: string;
	value: string;
	detail: string;
}

export interface PlatformMetadata {
	name: string;
	strapline: string;
	summary: string;
	city: string;
	liveWindowLabel: string;
	trustNotes: string[];
	sourceChannels: SourceChannel[];
	dashboards: AudienceDashboard[];
}

export interface NetworkModel {
	corridors: MobilityCorridor[];
	incidents: MobilityIncident[];
	hotspots: HotspotCluster[];
}

export interface TransitModel {
	stops: TransitStop[];
	routes: TransitRoute[];
}

export interface ConsumerModel {
	scenarios: CommuterScenario[];
}

export interface BusinessModel {
	operations: FleetOperation[];
}

export interface GovernmentModel {
	snapshot: CityOperationsSnapshot;
	workflows: GovernmentWorkflow[];
	infrastructurePriorities: string[];
}

export interface IntelligenceModel {
	recommendations: Recommendation[];
}

export interface MovaMockData {
	platform: PlatformMetadata;
	network: NetworkModel;
	transit: TransitModel;
	consumer: ConsumerModel;
	business: BusinessModel;
	government: GovernmentModel;
	intelligence: IntelligenceModel;
}

export type SegmentGeometry = [number, number][];
export type SegmentGeometryMap = Partial<Record<string, SegmentGeometry>>;

export type Segment = MobilityCorridor;
export type Stop = TransitStop;
export type Incident = MobilityIncident;
export type PlatformModel = PlatformMetadata;
