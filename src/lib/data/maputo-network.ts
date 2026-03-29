import type {
	Audience,
	Incident,
	IncidentSeverity,
	NetworkSnapshot,
	PlatformModel,
	Segment,
	SignalMix,
	SignalSource,
	Stop,
	StopStatus,
	Urgency
} from '$lib/types';

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

export const MAPUTO_PLATFORM_MODEL: PlatformModel = {
	name: 'Inteligência de Mobilidade Maputo',
	strapline: 'Uma imagem operacional partilhada para chapas, equipas municipais e operadores logísticos.',
	summary:
		'Uma camada de mobilidade centralizada que combina detetores automáticos, relatórios da comunidade e verificação operacional para rastrear corredores, paragens emergentes e incidentes por Maputo, quase em tempo real.',
	sourceChannels: [
		{
			id: 'automated',
			label: 'Sondas Automáticas',
			description:
				'Telemóveis de motoristas, rastreadores de frota e feeds municipais contribuem com pings contínuos de localização.'
		},
		{
			id: 'crowdsourced',
			label: 'Validação da Comunidade',
			description:
				'Motoristas, passageiros e controladores confirmam paragens emergentes, atrasos e alterações na via.'
		},
		{
			id: 'operator',
			label: 'Verificação Operacional',
			description:
				'Operadores parceiros e salas de controlo da cidade validam incidentes de alto impacto antes do alerta geral.'
		}
	],
	priorities: [
		{
			audience: 'b2g',
			title: 'Apoio à Coordenação Municipal',
			description:
				'Fornecer às equipas da cidade uma vista fiável dos fluxos de chapas, paragens informais e aglomerados de interrupções para o planeamento de intervenções e operações públicas.'
		},
		{
			audience: 'b2b',
			title: 'Expansão de Otimização Operacional',
			description:
				'Apresentar a mesma inteligência dos corredores para frotas logísticas, planeadores de recolha de lixo e terceiros que dependem de previsões precisas de encaminhamento e tempo.'
		}
	],
	useCases: [
		{
			id: 'waste-collection',
			title: 'Rota para recolha de resíduos',
			description:
				'Agrupar janelas de recolha conforme a saturação dos corredores e o fluxo de embarque informal.'
		},
		{
			id: 'city-planning',
			title: 'Apoio de Planeamento Urbano',
			description:
				'Identificar derivas frequentes de paragens e ligações com baixo serviço antes de avançar com melhoramentos na infraestrutura.'
		},
		{
			id: 'incident-response',
			title: 'Resposta Expresso de Emergência',
			description:
				'Detetar pontos de estrangulamento rapidamente e redirecionar ambulâncias, policias ou equipas operacionais no terreno.'
		},
		{
			id: 'fleet-eta',
			title: 'Previsão Prazos e Previsões (ETAs)',
			description:
				'Publicar a pressão de corredores para as equipas logísticas e operadores de transporte formularem planos de rotas mais favoráveis.'
		}
	]
};

export const MAPUTO_SEGMENTS: Segment[] = [
	{
		id: 'av-mocambique',
		name: 'Av. de Mocambique',
		zone: 'Zimpeto -> Combatentes',
		description:
			'Primary northern chapa spine feeding dense commuter demand into central Maputo.',
		serviceProfile: 'High-density chapa spine',
		routeWaypoints: [
			[-25.879, 32.543],
			[-25.9031, 32.5579],
			[-25.9311, 32.5743],
			[-25.946, 32.582]
		],
		metrics: { speed: 16, congestion: 91, delay: 18, liveVehicles: 11, stopCoverage: 76 },
		signalMix: { automated: 14, crowdsourced: 9, operator: 4 },
		dataQuality: { confidence: 86, freshnessMinutes: 3 },
		targetAudiences: ['b2g', 'b2b'],
		planningUseCases: [
			'Prioritize waste collection before northbound curbside spillover peaks.',
			'Measure recurring stop drift around Combatentes for stop formalization.',
			'Support emergency routing when northern inflows block city access.'
		]
	},
	{
		id: 'n4-matola',
		name: 'N4 / Entrada da Matola',
		zone: 'Matola Gare -> Machava',
		description:
			'Industrial gateway corridor connecting private fleets, chapas, and peri-urban inflows.',
		serviceProfile: 'Industrial gateway',
		routeWaypoints: [
			[-25.921, 32.455],
			[-25.9196, 32.4795],
			[-25.9218, 32.5075],
			[-25.9318, 32.5397]
		],
		metrics: { speed: 22, congestion: 76, delay: 12, liveVehicles: 8, stopCoverage: 70 },
		signalMix: { automated: 12, crowdsourced: 4, operator: 5 },
		dataQuality: { confidence: 82, freshnessMinutes: 5 },
		targetAudiences: ['b2g', 'b2b'],
		planningUseCases: [
			'Coordinate industrial access windows with commuter surges near Machava.',
			'Improve fleet ETA predictions for cross-border or warehouse logistics.',
			'Flag loading friction before it spills back onto the N4 approach.'
		]
	},
	{
		id: 'guerra-popular',
		name: 'Av. Guerra Popular',
		zone: 'Combatentes -> Baixa',
		description:
			'Downtown feeder corridor where chapa boarding pressure regularly spills into through lanes.',
		serviceProfile: 'Downtown feeder',
		routeWaypoints: [
			[-25.946, 32.582],
			[-25.9557, 32.5788],
			[-25.969, 32.572]
		],
		metrics: { speed: 19, congestion: 83, delay: 14, liveVehicles: 9, stopCoverage: 82 },
		signalMix: { automated: 11, crowdsourced: 6, operator: 4 },
		dataQuality: { confidence: 84, freshnessMinutes: 4 },
		targetAudiences: ['b2g', 'b2b'],
		planningUseCases: [
			'Locate curb encroachment that slows waste collection and municipal service access.',
			'Identify where informal alighting patterns distort downtown lane use.',
			'Improve dispatch decisions for urgent response into Baixa.'
		]
	},
	{
		id: 'vinte-quatro-julho',
		name: 'Av. 24 de Julho',
		zone: 'Baixa -> Museu',
		description:
			'Central connector balancing downtown demand with museum-side transfers and mixed traffic.',
		serviceProfile: 'Mixed civic connector',
		routeWaypoints: [
			[-25.969, 32.572],
			[-25.9677, 32.5751],
			[-25.964, 32.596]
		],
		metrics: { speed: 31, congestion: 57, delay: 7, liveVehicles: 7, stopCoverage: 90 },
		signalMix: { automated: 8, crowdsourced: 3, operator: 3 },
		dataQuality: { confidence: 88, freshnessMinutes: 6 },
		targetAudiences: ['b2g', 'b2b'],
		planningUseCases: [
			'Track central transfer reliability for city planning baselines.',
			'Help logistics fleets avoid downtown dwell spikes around Museu transfers.'
		]
	},
	{
		id: 'marginal',
		name: 'Av. da Marginal',
		zone: 'Costa do Sol -> Museu',
		description:
			'Coastal corridor whose travel times change quickly with weather, leisure demand, and event traffic.',
		serviceProfile: 'Coastal distributor',
		routeWaypoints: [
			[-25.918, 32.642],
			[-25.9435, 32.6175],
			[-25.964, 32.596]
		],
		metrics: { speed: 38, congestion: 43, delay: 4, liveVehicles: 6, stopCoverage: 94 },
		signalMix: { automated: 7, crowdsourced: 2, operator: 2 },
		dataQuality: { confidence: 92, freshnessMinutes: 7 },
		targetAudiences: ['b2g', 'b2b'],
		planningUseCases: [
			'Predict coastal accessibility for emergency and event operations.',
			'Time lower-priority fleet movements during quieter shoulder periods.'
		]
	},
	{
		id: 'mao-tse-tung',
		name: 'Av. Mao Tse Tung',
		zone: 'Combatentes -> Museu',
		description:
			'Midtown relief corridor linking Combatentes interchange to the museum and civic core.',
		serviceProfile: 'Midtown relief corridor',
		routeWaypoints: [
			[-25.946, 32.582],
			[-25.9537, 32.5914],
			[-25.964, 32.596]
		],
		metrics: { speed: 26, congestion: 67, delay: 9, liveVehicles: 8, stopCoverage: 86 },
		signalMix: { automated: 9, crowdsourced: 5, operator: 4 },
		dataQuality: { confidence: 85, freshnessMinutes: 5 },
		targetAudiences: ['b2g', 'b2b'],
		planningUseCases: [
			'Estimate midtown fallback capacity when downtown routes degrade.',
			'Inform city interventions at the Combatentes transfer edge.'
		]
	},
	{
		id: 'julius-nyerere',
		name: 'Av. Julius Nyerere',
		zone: 'Museu -> Costa do Sol',
		description:
			'Northeast distributor connecting museum transfers with coastal and residential demand.',
		serviceProfile: 'Residential distributor',
		routeWaypoints: [
			[-25.964, 32.596],
			[-25.9504, 32.6127],
			[-25.9313, 32.6328],
			[-25.918, 32.642]
		],
		metrics: { speed: 33, congestion: 48, delay: 5, liveVehicles: 6, stopCoverage: 92 },
		signalMix: { automated: 8, crowdsourced: 2, operator: 2 },
		dataQuality: { confidence: 90, freshnessMinutes: 6 },
		targetAudiences: ['b2g', 'b2b'],
		planningUseCases: [
			'Plan collection, school, and service access around coastal commuter patterns.',
			'Protect museum-side transfer resilience when the Marginal degrades.'
		]
	}
];

export const MAPUTO_STOPS: Stop[] = [
	{
		id: 'zimpeto-terminal',
		name: 'Zimpeto Terminal',
		coordinates: [-25.879, 32.543],
		status: 'interchange',
		confidence: 94,
		note: 'Large northern transfer hub with repeat chapa clustering.',
		segmentIds: ['av-mocambique']
	},
	{
		id: 'mercado-zimpeto',
		name: 'Mercado do Zimpeto',
		coordinates: [-25.892, 32.551],
		status: 'dynamic',
		confidence: 74,
		note: 'Crowd-confirmed stop drift around market frontage during peaks.',
		segmentIds: ['av-mocambique']
	},
	{
		id: 'junta-combatentes',
		name: 'Combatentes Junction',
		coordinates: [-25.946, 32.582],
		status: 'interchange',
		confidence: 97,
		note: 'High-volume transfer point connecting multiple central corridors.',
		segmentIds: ['av-mocambique', 'guerra-popular', 'mao-tse-tung']
	},
	{
		id: 'matola-gare',
		name: 'Matola Gare',
		coordinates: [-25.921, 32.455],
		status: 'interchange',
		confidence: 91,
		note: 'Gateway between peri-urban commuters and industrial traffic.',
		segmentIds: ['n4-matola']
	},
	{
		id: 'machava-junction',
		name: 'Machava Junction',
		coordinates: [-25.9248, 32.514],
		status: 'dynamic',
		confidence: 71,
		note: 'Informal boarding zone moves with warehouse shift changes.',
		segmentIds: ['n4-matola']
	},
	{
		id: 'machava-terminal',
		name: 'Machava Terminal',
		coordinates: [-25.9318, 32.5397],
		status: 'confirmed',
		confidence: 87,
		note: 'Stable turnaround and loading area near the eastern approach.',
		segmentIds: ['n4-matola']
	},
	{
		id: 'baixa-central',
		name: 'Baixa Central',
		coordinates: [-25.969, 32.572],
		status: 'interchange',
		confidence: 95,
		note: 'Dense downtown interchange tied to retail, ferry, and office activity.',
		segmentIds: ['guerra-popular', 'vinte-quatro-julho']
	},
	{
		id: 'praca-trabalhadores',
		name: 'Praca dos Trabalhadores',
		coordinates: [-25.9649, 32.5756],
		status: 'dynamic',
		confidence: 69,
		note: 'Passenger pickup edge fluctuates with curb availability and events.',
		segmentIds: ['guerra-popular']
	},
	{
		id: 'museu-hub',
		name: 'Museu Hub',
		coordinates: [-25.964, 32.596],
		status: 'interchange',
		confidence: 96,
		note: 'Core interchange for civic, coastal, and midtown movements.',
		segmentIds: ['vinte-quatro-julho', 'marginal', 'mao-tse-tung', 'julius-nyerere']
	},
	{
		id: 'malhangalene',
		name: 'Malhangalene',
		coordinates: [-25.9537, 32.5914],
		status: 'confirmed',
		confidence: 84,
		note: 'Reliable midtown pickup cluster with moderate dwell times.',
		segmentIds: ['mao-tse-tung']
	},
	{
		id: 'sommerchield',
		name: 'Sommerchield',
		coordinates: [-25.9504, 32.6127],
		status: 'confirmed',
		confidence: 82,
		note: 'Residential corridor stop used by both commuter and school traffic.',
		segmentIds: ['julius-nyerere']
	},
	{
		id: 'triunfo-fringe',
		name: 'Triunfo Fringe',
		coordinates: [-25.9313, 32.6328],
		status: 'dynamic',
		confidence: 67,
		note: 'Stop location drifts with beach demand and roadside parking pressure.',
		segmentIds: ['julius-nyerere', 'marginal']
	},
	{
		id: 'costa-do-sol',
		name: 'Costa do Sol',
		coordinates: [-25.918, 32.642],
		status: 'interchange',
		confidence: 89,
		note: 'Coastal transfer anchor that shifts intensity by time of day and weather.',
		segmentIds: ['marginal', 'julius-nyerere']
	}
];

export const MAPUTO_INCIDENTS: Incident[] = [
	{
		id: 'combatentes-overflow',
		title: 'Combatentes curbside overflow',
		coordinates: [-25.9462, 32.5824],
		severity: 'critical',
		source: 'crowdsourced',
		reportedMinutesAgo: 8,
		summary:
			'Improvised boarding and roadside waiting are spilling into through lanes at the junction.',
		segmentIds: ['av-mocambique', 'guerra-popular', 'mao-tse-tung']
	},
	{
		id: 'machava-loading-friction',
		title: 'Machava loading friction',
		coordinates: [-25.9242, 32.515],
		severity: 'disruption',
		source: 'operator',
		reportedMinutesAgo: 14,
		summary:
			'Freight and commuter loading cycles are compressing lane capacity near warehouse access.',
		segmentIds: ['n4-matola']
	},
	{
		id: 'baixa-curbside-drift',
		title: 'Baixa curbside drift',
		coordinates: [-25.9663, 32.5742],
		severity: 'advisory',
		source: 'crowdsourced',
		reportedMinutesAgo: 17,
		summary:
			'Passenger pickups have shifted one block east, increasing downtown dwell times.',
		segmentIds: ['guerra-popular', 'vinte-quatro-julho']
	},
	{
		id: 'marginal-flood-pocket',
		title: 'Marginal flood pocket',
		coordinates: [-25.9439, 32.6178],
		severity: 'disruption',
		source: 'automated',
		reportedMinutesAgo: 12,
		summary:
			'Speed probes show repeated braking and lane changes around a localized drainage issue.',
		segmentIds: ['marginal', 'julius-nyerere']
	},
	{
		id: 'museu-transfer-surge',
		title: 'Museu transfer surge',
		coordinates: [-25.9643, 32.5958],
		severity: 'disruption',
		source: 'operator',
		reportedMinutesAgo: 10,
		summary:
			'Transfer demand is stacking curb occupancy around the museum interchange.',
		segmentIds: ['vinte-quatro-julho', 'marginal', 'mao-tse-tung', 'julius-nyerere']
	}
];

const stopsBySegment = new Map<string, Stop[]>();
const incidentsBySegment = new Map<string, Incident[]>();

for (const stop of MAPUTO_STOPS) {
	for (const segmentId of stop.segmentIds) {
		const segmentStops = stopsBySegment.get(segmentId) ?? [];
		segmentStops.push(stop);
		stopsBySegment.set(segmentId, segmentStops);
	}
}

for (const incident of MAPUTO_INCIDENTS) {
	for (const segmentId of incident.segmentIds) {
		const segmentIncidents = incidentsBySegment.get(segmentId) ?? [];
		segmentIncidents.push(incident);
		incidentsBySegment.set(segmentId, segmentIncidents);
	}
}

export function getStopsForSegment(segment: Segment, stops = stopsBySegment): Stop[] {
	return stops.get(segment.id) ?? [];
}

export function getIncidentsForSegment(segment: Segment, incidents = incidentsBySegment): Incident[] {
	return incidents.get(segment.id) ?? [];
}

export function getSegmentPressureScore(segment: Segment): number {
	const incidentWeight = getIncidentsForSegment(segment).length * 6;
	const crowdWeight = segment.signalMix.crowdsourced * 1.2;
	const lowCoveragePenalty = (100 - segment.metrics.stopCoverage) * 0.08;
	const rawScore =
		segment.metrics.congestion * 0.45 +
		segment.metrics.delay * 1.8 +
		crowdWeight +
		incidentWeight +
		lowCoveragePenalty;

	return Math.round(clamp(rawScore));
}

export function getUrgencyFromScore(score: number): Urgency {
	if (score >= 85) return 'critical';
	if (score >= 68) return 'high';
	if (score >= 46) return 'moderate';
	return 'low';
}

export function getRouteUrgency(segment: Segment): Urgency {
	return getUrgencyFromScore(getSegmentPressureScore(segment));
}

export function getUrgencyLabel(urgency: Urgency): string {
	if (urgency === 'critical') return 'Critical';
	if (urgency === 'high') return 'High';
	if (urgency === 'moderate') return 'Moderate';
	return 'Low';
}

export function getRouteStateLabel(segment: Segment): string {
	const score = getSegmentPressureScore(segment);
	return `${getUrgencyLabel(getRouteUrgency(segment))} pressure · ${score}/100`;
}

export function getRouteDetailLabel(segment: Segment): string {
	return `${segment.metrics.speed} km/h · ${segment.metrics.liveVehicles} live probes · ${getIncidentsForSegment(segment).length} incidents`;
}

export function getSegmentSignalLabel(segment: Segment): string {
	return `${segment.signalMix.automated} automated · ${segment.signalMix.crowdsourced} crowd · ${segment.signalMix.operator} operator`;
}

export function getConfidenceLabel(segment: Segment): string {
	return `${segment.dataQuality.confidence}% confidence · ${segment.dataQuality.freshnessMinutes} min freshness`;
}

export function getStopStatusLabel(status: StopStatus): string {
	if (status === 'interchange') return 'Interchange';
	if (status === 'dynamic') return 'Dynamic stop';
	return 'Confirmed stop';
}

export function getIncidentSeverityLabel(severity: IncidentSeverity): string {
	if (severity === 'critical') return 'Critical incident';
	if (severity === 'disruption') return 'Disruption';
	return 'Advisory';
}

export function getSignalSourceLabel(source: SignalSource): string {
	if (source === 'crowdsourced') return 'Crowd signal';
	if (source === 'operator') return 'Operator verification';
	return 'Automated probe';
}

export function getAudienceLabel(audience: Audience): string {
	return audience.toUpperCase();
}

export function getNetworkSignalMix(segments: Segment[] = MAPUTO_SEGMENTS): SignalMix {
	return segments.reduce(
		(accumulator, segment) => ({
			automated: accumulator.automated + segment.signalMix.automated,
			crowdsourced: accumulator.crowdsourced + segment.signalMix.crowdsourced,
			operator: accumulator.operator + segment.signalMix.operator
		}),
		{ automated: 0, crowdsourced: 0, operator: 0 }
	);
}

export function getNetworkSnapshot(
	segments: Segment[] = MAPUTO_SEGMENTS,
	stops: Stop[] = MAPUTO_STOPS,
	incidents: Incident[] = MAPUTO_INCIDENTS
): NetworkSnapshot {
	const liveVehicleCount = segments.reduce(
		(total, segment) => total + segment.metrics.liveVehicles,
		0
	);
	const crowdSignalCount = segments.reduce(
		(total, segment) => total + segment.signalMix.crowdsourced,
		0
	);
	const averageConfidence =
		segments.reduce((total, segment) => total + segment.dataQuality.confidence, 0) / segments.length;

	return {
		corridorCount: segments.length,
		mappedStopCount: stops.length,
		dynamicStopCount: stops.filter((stop) => stop.status === 'dynamic').length,
		liveVehicleCount,
		activeIncidentCount: incidents.length,
		crowdSignalCount,
		averageConfidence: Math.round(averageConfidence)
	};
}

export function getPrioritizedSegments(segments: Segment[] = MAPUTO_SEGMENTS): Segment[] {
	return [...segments].sort((left, right) => {
		return getSegmentPressureScore(right) - getSegmentPressureScore(left);
	});
}
