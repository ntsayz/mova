import type {
	Audience,
	CommuterScenario,
	FleetOperation,
	GovernmentWorkflow,
	HotspotCluster,
	Incident,
	IncidentCategory,
	IncidentSeverity,
	KeyMetric,
	MobilityCorridor,
	MovaMockData,
	PlatformMetadata,
	Recommendation,
	SignalMix,
	SignalSource,
	Stop,
	StopStatus,
	TransitRoute,
	TransitStop,
	TransitMode,
	Urgency
} from '$lib/types';

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

const priorityWeight: Record<Urgency, number> = {
	low: 0,
	moderate: 1,
	high: 2,
	critical: 3
};

const MOVA_PLATFORM: PlatformMetadata = {
	name: 'Mova',
	strapline: 'One mobility intelligence layer for citizens, operators, and city teams.',
	summary:
		'A Maputo-first mobility mock that combines corridor pressure, public transport visibility, and audience-specific decision support in one shared operating surface.',
	city: 'Maputo + Matola',
	liveWindowLabel: 'Live mock state · refreshed within 5 minutes',
	trustNotes: [
		'Confidence and freshness are visible on every major corridor.',
		'Crowd input is blended with automated probes and operator verification.',
		'Recommendations change by audience, but every view stays anchored to the same city state.'
	],
	sourceChannels: [
		{
			id: 'automated',
			label: 'Automated probes',
			description:
				'Driver phones, fleet trackers, and AVL feeds contribute continuous motion traces across the city.'
		},
		{
			id: 'crowdsourced',
			label: 'Crowd validation',
			description:
				'Passengers, drivers, and dispatchers confirm curb drift, delays, and boarding pressure in near real time.'
		},
		{
			id: 'operator',
			label: 'Operational verification',
			description:
				'Fleet teams, TPM, and control rooms validate high-impact incidents before escalation.'
		}
	],
	dashboards: [
		{
			audience: 'b2c',
			label: 'Citizen',
			headline: 'Move through Maputo with less guesswork.',
			summary:
				'Show route alternatives, departure timing, safety context, and public transport visibility for daily movement.',
			defaultCorridorId: 'av-mocambique',
			focusIds: ['av-mocambique', 'guerra-popular', 'julius-nyerere']
		},
		{
			audience: 'b2b',
			label: 'Business',
			headline: 'Protect fleet reliability and operating margin.',
			summary:
				'Turn corridor pressure into dispatch decisions, ETA buffers, and cost exposure control for business operations.',
			defaultCorridorId: 'n4-matola',
			focusIds: ['n4-matola', 'guerra-popular', 'marginal']
		},
		{
			audience: 'b2g',
			label: 'Government',
			headline: 'See choke points early enough to act.',
			summary:
				'Support corridor management, incident response, and infrastructure prioritization from one city-wide view.',
			defaultCorridorId: 'combatentes-spine',
			focusIds: ['combatentes-spine', 'marginal', 'n4-matola']
		}
	]
};

export const MAPUTO_CORRIDORS: MobilityCorridor[] = [
	{
		id: 'av-mocambique',
		name: 'Av. de Mocambique',
		zone: 'Zimpeto -> Combatentes',
		description:
			'Primary northern commuter spine carrying dense weekday inflows into central Maputo.',
		serviceProfile: 'High-density commuter corridor',
		routeWaypoints: [
			[-25.879, 32.543],
			[-25.9031, 32.5579],
			[-25.9311, 32.5743],
			[-25.946, 32.582]
		],
		metrics: {
			speed: 16,
			congestion: 91,
			delay: 18,
			liveVehicles: 12,
			stopCoverage: 77,
			travelTimeMinutes: 42,
			reliability: 58,
			safetyScore: 62
		},
		signalMix: { automated: 16, crowdsourced: 11, operator: 4 },
		dataQuality: { confidence: 87, freshnessMinutes: 3 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['06:10-08:20', '16:40-18:30'],
		linkedTransitRouteIds: ['chapa-005', 'chapa-020'],
		planningUseCases: [
			'Balance morning inflows before Combatentes receives overflow from multiple feeder routes.',
			'Measure informal stop drift to support safer pickup areas and curb management.',
			'Trigger earlier departure guidance for commuters headed into Baixa.'
		],
		audienceNotes: {
			b2c: 'Best for early commuters before 06:40. After that, boarding pressure and stop drift make arrivals less predictable.',
			b2b: 'Northbound field and delivery crews need larger buffers because queueing begins before downtown incidents are visible.',
			b2g: 'This is the earliest city-wide pressure signal for morning demand and should trigger curb and flow interventions at Combatentes.'
		}
	},
	{
		id: 'n4-matola',
		name: 'N4 / Entrada da Matola',
		zone: 'Matola Gare -> Machava',
		description:
			'Industrial gateway linking Matola commuter demand, warehouse access, and cross-city logistics movement.',
		serviceProfile: 'Industrial and commuter gateway',
		routeWaypoints: [
			[-25.921, 32.455],
			[-25.9196, 32.4795],
			[-25.9218, 32.5075],
			[-25.9318, 32.5397]
		],
		metrics: {
			speed: 22,
			congestion: 76,
			delay: 12,
			liveVehicles: 10,
			stopCoverage: 72,
			travelTimeMinutes: 31,
			reliability: 69,
			safetyScore: 64
		},
		signalMix: { automated: 14, crowdsourced: 5, operator: 6 },
		dataQuality: { confidence: 84, freshnessMinutes: 4 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['05:40-07:30', '15:45-17:30'],
		linkedTransitRouteIds: ['chapa-015', 'tpm-matola'],
		planningUseCases: [
			'Coordinate industrial gate access with commuter peaks near Machava.',
			'Improve ETA buffers for warehouse dispatch and corporate transport.',
			'Flag loading friction before it spills back onto the Matola approach.'
		],
		audienceNotes: {
			b2c: 'Works best before shift changes. When warehouse loading overlaps with chapa demand, travel times jump quickly.',
			b2b: 'This corridor determines dispatch reliability for logistics and service fleets moving between Matola and central Maputo.',
			b2g: 'Machava should be treated as a managed pressure zone because commercial access and public mobility collide here.'
		}
	},
	{
		id: 'combatentes-spine',
		name: 'Combatentes Spine',
		zone: 'Combatentes -> Baixa',
		description:
			'Central transfer spine where boarding overflow and lane friction reshape the quality of downtown access.',
		serviceProfile: 'Core transfer spine',
		routeWaypoints: [
			[-25.946, 32.582],
			[-25.9557, 32.5788],
			[-25.969, 32.572]
		],
		metrics: {
			speed: 18,
			congestion: 88,
			delay: 16,
			liveVehicles: 11,
			stopCoverage: 83,
			travelTimeMinutes: 24,
			reliability: 55,
			safetyScore: 59
		},
		signalMix: { automated: 12, crowdsourced: 8, operator: 5 },
		dataQuality: { confidence: 86, freshnessMinutes: 3 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['06:50-09:10', '16:20-18:10'],
		linkedTransitRouteIds: ['chapa-005', 'chapa-015', 'chapa-020'],
		planningUseCases: [
			'Detect curbside overflow before it blocks through movement into Baixa.',
			'Coordinate downtown handoffs for logistics and corporate transport.',
			'Prioritize enforcement and temporary lane management during surge periods.'
		],
		audienceNotes: {
			b2c: 'If this spine is unstable, transfers into Baixa become the main source of uncertainty even when origin corridors look normal.',
			b2b: 'Downtown delivery waves should be timed around this corridor because small disruptions here amplify across multiple routes.',
			b2g: 'This is the most sensitive control point for transfer discipline, curb access, and visible incident response in the core.'
		}
	},
	{
		id: 'vinte-quatro-julho',
		name: 'Av. 24 de Julho',
		zone: 'Baixa -> Museu',
		description:
			'Central connector balancing civic demand, business access, and transfer movement toward Museu.',
		serviceProfile: 'Mixed civic connector',
		routeWaypoints: [
			[-25.969, 32.572],
			[-25.9677, 32.5751],
			[-25.964, 32.596]
		],
		metrics: {
			speed: 30,
			congestion: 57,
			delay: 7,
			liveVehicles: 8,
			stopCoverage: 91,
			travelTimeMinutes: 15,
			reliability: 81,
			safetyScore: 74
		},
		signalMix: { automated: 9, crowdsourced: 3, operator: 3 },
		dataQuality: { confidence: 89, freshnessMinutes: 6 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['07:10-08:45', '17:00-18:20'],
		linkedTransitRouteIds: ['chapa-020', 'tpm-matola'],
		planningUseCases: [
			'Protect dependable cross-town movement when downtown access is unstable.',
			'Preserve service access to business and civic destinations around Museu.',
			'Serve as a lower-friction fallback when central boarding pressure increases.'
		],
		audienceNotes: {
			b2c: 'Usually the cleanest central connector for predictable trips into Museu and nearby civic destinations.',
			b2b: 'Use it as the default fallback for business movement when Combatentes and Baixa curb pressure rise.',
			b2g: 'This corridor shows whether central mitigation is working because it should remain more stable than transfer-heavy spines.'
		}
	},
	{
		id: 'marginal',
		name: 'Av. da Marginal',
		zone: 'Costa do Sol -> Museu',
		description:
			'Coastal corridor whose performance swings quickly with drainage issues, weather, and leisure demand.',
		serviceProfile: 'Coastal distributor',
		routeWaypoints: [
			[-25.918, 32.642],
			[-25.9435, 32.6175],
			[-25.964, 32.596]
		],
		metrics: {
			speed: 34,
			congestion: 49,
			delay: 6,
			liveVehicles: 7,
			stopCoverage: 94,
			travelTimeMinutes: 21,
			reliability: 77,
			safetyScore: 70
		},
		signalMix: { automated: 9, crowdsourced: 3, operator: 3 },
		dataQuality: { confidence: 91, freshnessMinutes: 6 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['07:00-08:30', '17:10-19:00'],
		linkedTransitRouteIds: ['tpm-costa'],
		planningUseCases: [
			'Maintain a reliable coastal fallback when inland connectors degrade.',
			'Flag flood or drainage events before they affect response routes.',
			'Protect event-day access and public transport reliability to the shoreline.'
		],
		audienceNotes: {
			b2c: 'A useful fallback for coast-side commuters, but weather and drainage issues can make it unreliable very quickly.',
			b2b: 'High-value or time-sensitive routes should avoid this corridor when flooding indicators appear because recovery is uneven.',
			b2g: 'Drainage and event management are the main levers here; the corridor needs rapid status visibility rather than constant enforcement.'
		}
	},
	{
		id: 'mao-tse-tung',
		name: 'Av. Mao Tse Tung',
		zone: 'Combatentes -> Museu',
		description:
			'Midtown relief corridor that redistributes demand from Combatentes toward the civic core.',
		serviceProfile: 'Midtown relief corridor',
		routeWaypoints: [
			[-25.946, 32.582],
			[-25.9537, 32.5914],
			[-25.964, 32.596]
		],
		metrics: {
			speed: 25,
			congestion: 66,
			delay: 9,
			liveVehicles: 9,
			stopCoverage: 87,
			travelTimeMinutes: 18,
			reliability: 73,
			safetyScore: 71
		},
		signalMix: { automated: 10, crowdsourced: 5, operator: 4 },
		dataQuality: { confidence: 86, freshnessMinutes: 5 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['06:40-08:10', '16:50-18:20'],
		linkedTransitRouteIds: ['chapa-020'],
		planningUseCases: [
			'Carry overflow away from Combatentes when downtown spines degrade.',
			'Support safer trip planning into Museu from midtown origins.',
			'Preserve secondary access for emergency and business routing.'
		],
		audienceNotes: {
			b2c: 'A practical relief route when downtown boarding pressure rises, especially for trips ending near Museu.',
			b2b: 'Useful for rerouting smaller fleets or service teams that do not need direct Baixa access.',
			b2g: 'This corridor shows whether the city still has fallback capacity when Combatentes is under strain.'
		}
	},
	{
		id: 'julius-nyerere',
		name: 'Av. Julius Nyerere',
		zone: 'Museu -> Costa do Sol',
		description:
			'Northeast distributor linking Museu transfers, schools, residential demand, and the coastal edge.',
		serviceProfile: 'Residential and school distributor',
		routeWaypoints: [
			[-25.964, 32.596],
			[-25.9504, 32.6127],
			[-25.9313, 32.6328],
			[-25.918, 32.642]
		],
		metrics: {
			speed: 32,
			congestion: 51,
			delay: 5,
			liveVehicles: 7,
			stopCoverage: 92,
			travelTimeMinutes: 23,
			reliability: 83,
			safetyScore: 79
		},
		signalMix: { automated: 8, crowdsourced: 3, operator: 2 },
		dataQuality: { confidence: 90, freshnessMinutes: 6 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['06:50-08:00', '15:30-17:10'],
		linkedTransitRouteIds: ['tpm-costa'],
		planningUseCases: [
			'Maintain predictable movement for school, residential, and coastal demand.',
			'Act as a stable fallback when the Marginal becomes weather-sensitive.',
			'Protect east-side access to Museu interchange and civic destinations.'
		],
		audienceNotes: {
			b2c: 'Usually the safest and most dependable choice for coast-side school and residential trips into Museu.',
			b2b: 'A better corridor than the Marginal for predictable east-side service runs when conditions are unstable.',
			b2g: 'Keep this corridor dependable to preserve network resilience when the coastal edge is disrupted.'
		}
	}
];

export const MAPUTO_TRANSIT_ROUTES: TransitRoute[] = [
	{
		id: 'chapa-005',
		code: '005',
		name: 'Zimpeto - Baixa',
		mode: 'chapa',
		operator: 'Northern chapa association',
		corridorIds: ['av-mocambique', 'combatentes-spine'],
		stopIds: [
			'zimpeto-terminal',
			'mercado-zimpeto',
			'junta-combatentes',
			'praca-trabalhadores',
			'baixa-central'
		],
		serviceWindow: '05:00-21:00',
		headwayMinutes: [4, 10],
		reliability: 63,
		fareLabel: 'Cash fare, low-cost frequent corridor'
	},
	{
		id: 'chapa-015',
		code: '015',
		name: 'Matola Gare - Baixa',
		mode: 'chapa',
		operator: 'Matola corridor operators',
		corridorIds: ['n4-matola', 'combatentes-spine'],
		stopIds: [
			'matola-gare',
			'machava-junction',
			'machava-terminal',
			'junta-combatentes',
			'baixa-central'
		],
		serviceWindow: '05:00-20:30',
		headwayMinutes: [5, 12],
		reliability: 61,
		fareLabel: 'Cash fare with strong commuter demand'
	},
	{
		id: 'chapa-020',
		code: '020',
		name: 'Combatentes - Museu Relief',
		mode: 'chapa',
		operator: 'Urban feeder operators',
		corridorIds: ['av-mocambique', 'mao-tse-tung', 'vinte-quatro-julho'],
		stopIds: ['junta-combatentes', 'malhangalene', 'museu-hub', 'baixa-central'],
		serviceWindow: '05:30-20:00',
		headwayMinutes: [6, 14],
		reliability: 68,
		fareLabel: 'Flexible transfer route for midtown connections'
	},
	{
		id: 'tpm-costa',
		code: 'TPM-Costa',
		name: 'Costa do Sol - Museu',
		mode: 'bus',
		operator: 'TPM',
		corridorIds: ['julius-nyerere', 'marginal'],
		stopIds: ['costa-do-sol', 'triunfo-fringe', 'sommerchield', 'museu-hub'],
		serviceWindow: '05:30-22:00',
		headwayMinutes: [10, 18],
		reliability: 76,
		fareLabel: 'Formal bus corridor with more stable stopping patterns'
	},
	{
		id: 'tpm-matola',
		code: 'TPM-Matola',
		name: 'Matola Express - Museu',
		mode: 'bus',
		operator: 'TPM',
		corridorIds: ['n4-matola', 'vinte-quatro-julho'],
		stopIds: ['matola-gare', 'machava-terminal', 'baixa-central', 'museu-hub'],
		serviceWindow: '05:20-21:10',
		headwayMinutes: [12, 20],
		reliability: 72,
		fareLabel: 'Express municipal service for commuter and civic trips'
	}
];

export const MAPUTO_STOPS: TransitStop[] = [
	{
		id: 'zimpeto-terminal',
		name: 'Zimpeto Terminal',
		coordinates: [-25.879, 32.543],
		status: 'interchange',
		confidence: 94,
		note: 'Large northern transfer hub with repeat chapa clustering.',
		corridorIds: ['av-mocambique'],
		transitRouteIds: ['chapa-005']
	},
	{
		id: 'mercado-zimpeto',
		name: 'Mercado do Zimpeto',
		coordinates: [-25.892, 32.551],
		status: 'dynamic',
		confidence: 75,
		note: 'Pickup edge moves around market frontage during peak boarding.',
		corridorIds: ['av-mocambique'],
		transitRouteIds: ['chapa-005']
	},
	{
		id: 'junta-combatentes',
		name: 'Combatentes Junction',
		coordinates: [-25.946, 32.582],
		status: 'interchange',
		confidence: 97,
		note: 'Key transfer node linking north, Matola, downtown, and midtown movement.',
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		transitRouteIds: ['chapa-005', 'chapa-015', 'chapa-020']
	},
	{
		id: 'matola-gare',
		name: 'Matola Gare',
		coordinates: [-25.921, 32.455],
		status: 'interchange',
		confidence: 92,
		note: 'Large commuter entry point connecting Matola inflow with central Maputo demand.',
		corridorIds: ['n4-matola'],
		transitRouteIds: ['chapa-015', 'tpm-matola']
	},
	{
		id: 'machava-junction',
		name: 'Machava Junction',
		coordinates: [-25.9248, 32.514],
		status: 'dynamic',
		confidence: 72,
		note: 'Informal boarding area that shifts with warehouse shifts and curb access.',
		corridorIds: ['n4-matola'],
		transitRouteIds: ['chapa-015']
	},
	{
		id: 'machava-terminal',
		name: 'Machava Terminal',
		coordinates: [-25.9318, 32.5397],
		status: 'confirmed',
		confidence: 88,
		note: 'Stable turnaround node before vehicles merge into central access corridors.',
		corridorIds: ['n4-matola'],
		transitRouteIds: ['chapa-015', 'tpm-matola']
	},
	{
		id: 'baixa-central',
		name: 'Baixa Central',
		coordinates: [-25.969, 32.572],
		status: 'interchange',
		confidence: 95,
		note: 'Dense interchange tied to retail, ferry, office, and logistics activity.',
		corridorIds: ['combatentes-spine', 'vinte-quatro-julho'],
		transitRouteIds: ['chapa-005', 'chapa-015', 'chapa-020', 'tpm-matola']
	},
	{
		id: 'praca-trabalhadores',
		name: 'Praca dos Trabalhadores',
		coordinates: [-25.9649, 32.5756],
		status: 'dynamic',
		confidence: 70,
		note: 'Passenger pickup edge fluctuates with curb access and event spillover.',
		corridorIds: ['combatentes-spine'],
		transitRouteIds: ['chapa-005']
	},
	{
		id: 'museu-hub',
		name: 'Museu Hub',
		coordinates: [-25.964, 32.596],
		status: 'interchange',
		confidence: 96,
		note: 'Core civic and coastal interchange for TPM and relief chapa routes.',
		corridorIds: ['vinte-quatro-julho', 'marginal', 'mao-tse-tung', 'julius-nyerere'],
		transitRouteIds: ['chapa-020', 'tpm-costa', 'tpm-matola']
	},
	{
		id: 'malhangalene',
		name: 'Malhangalene',
		coordinates: [-25.9537, 32.5914],
		status: 'confirmed',
		confidence: 84,
		note: 'Reliable midtown pickup cluster with moderate dwell times.',
		corridorIds: ['mao-tse-tung'],
		transitRouteIds: ['chapa-020']
	},
	{
		id: 'sommerchield',
		name: 'Sommerchield',
		coordinates: [-25.9504, 32.6127],
		status: 'confirmed',
		confidence: 82,
		note: 'Residential stop used by school traffic, commuters, and TPM riders.',
		corridorIds: ['julius-nyerere'],
		transitRouteIds: ['tpm-costa']
	},
	{
		id: 'triunfo-fringe',
		name: 'Triunfo Fringe',
		coordinates: [-25.9313, 32.6328],
		status: 'dynamic',
		confidence: 68,
		note: 'Stop location drifts with beach demand and roadside parking pressure.',
		corridorIds: ['julius-nyerere', 'marginal'],
		transitRouteIds: ['tpm-costa']
	},
	{
		id: 'costa-do-sol',
		name: 'Costa do Sol',
		coordinates: [-25.918, 32.642],
		status: 'interchange',
		confidence: 90,
		note: 'Coastal transfer anchor with strong evening and weekend demand swings.',
		corridorIds: ['marginal', 'julius-nyerere'],
		transitRouteIds: ['tpm-costa']
	}
];

export const MAPUTO_INCIDENTS: Incident[] = [
	{
		id: 'combatentes-overflow',
		title: 'Combatentes curbside overflow',
		coordinates: [-25.9462, 32.5824],
		severity: 'critical',
		category: 'boarding',
		status: 'active',
		source: 'crowdsourced',
		reportedMinutesAgo: 8,
		summary:
			'Improvised boarding and roadside waiting are spilling into through lanes at the junction.',
		confidence: 88,
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		audienceImpact: {
			b2c: 'Expect transfer delays and lower predictability for trips finishing in Baixa.',
			b2b: 'Downtown deliveries and staff transport should avoid immediate handoffs through Combatentes.',
			b2g: 'This needs curb discipline and visible traffic management before it cascades into Baixa.'
		},
		responseGuidance: 'Deploy curb marshaling, enforce dwell limits, and push alternative routing through Mao Tse Tung.'
	},
	{
		id: 'machava-loading-friction',
		title: 'Machava loading friction',
		coordinates: [-25.9242, 32.515],
		severity: 'disruption',
		category: 'access',
		status: 'active',
		source: 'operator',
		reportedMinutesAgo: 14,
		summary:
			'Freight access and commuter loading cycles are compressing lane capacity near warehouse gates.',
		confidence: 84,
		corridorIds: ['n4-matola'],
		audienceImpact: {
			b2c: 'Shift-change trips are slowing down and stop positions are less stable near Machava.',
			b2b: 'Warehouse dispatch and service fleets should widen buffers before entering Machava.',
			b2g: 'This is a recurring mixed-use conflict zone between freight access and public mobility.'
		},
		responseGuidance: 'Stage gate access control and separate loading windows from commuter peaks.'
	},
	{
		id: 'baixa-curbside-drift',
		title: 'Baixa curbside drift',
		coordinates: [-25.9663, 32.5742],
		severity: 'advisory',
		category: 'boarding',
		status: 'monitoring',
		source: 'crowdsourced',
		reportedMinutesAgo: 17,
		summary:
			'Passenger pickups have shifted one block east, increasing dwell times around central access points.',
		confidence: 79,
		corridorIds: ['combatentes-spine', 'vinte-quatro-julho'],
		audienceImpact: {
			b2c: 'Trips into Baixa remain possible, but boarding points may not match the usual curb location.',
			b2b: 'Short urban delivery runs may lose time on the final handoff rather than on the main approach.',
			b2g: 'This is an early warning for unmanaged curb demand in the downtown core.'
		},
		responseGuidance: 'Reinforce pickup edges and monitor whether drift returns to the formal curb zone.'
	},
	{
		id: 'marginal-flood-pocket',
		title: 'Marginal flood pocket',
		coordinates: [-25.9439, 32.6178],
		severity: 'disruption',
		category: 'flooding',
		status: 'active',
		source: 'automated',
		reportedMinutesAgo: 12,
		summary:
			'Speed probes show repeated braking and lane changes around a localized drainage issue.',
		confidence: 86,
		corridorIds: ['marginal', 'julius-nyerere'],
		audienceImpact: {
			b2c: 'Coastal trips remain open, but the safer and steadier option is often Julius Nyerere.',
			b2b: 'Sensitive or time-bound routes should avoid the Marginal until drainage is cleared.',
			b2g: 'Drainage response here protects both coastal access and network resilience.'
		},
		responseGuidance: 'Dispatch drainage crews and publish fallback guidance toward Julius Nyerere.'
	},
	{
		id: 'museu-transfer-surge',
		title: 'Museu transfer surge',
		coordinates: [-25.9643, 32.5958],
		severity: 'disruption',
		category: 'congestion',
		status: 'active',
		source: 'operator',
		reportedMinutesAgo: 10,
		summary:
			'Transfer demand is stacking curb occupancy around the museum interchange.',
		confidence: 83,
		corridorIds: ['vinte-quatro-julho', 'marginal', 'mao-tse-tung', 'julius-nyerere'],
		audienceImpact: {
			b2c: 'Trips ending at Museu should expect slower transfers even if inbound corridors still look stable.',
			b2b: 'Museu-side handoffs need more dwell allowance and tighter sequencing.',
			b2g: 'The interchange is absorbing pressure from multiple corridors and needs active monitoring.'
		},
		responseGuidance: 'Spread arrivals across relief corridors and keep curb turnover moving at Museu.'
	}
];

export const MAPUTO_HOTSPOTS: HotspotCluster[] = [
	{
		id: 'hotspot-combatentes',
		name: 'Combatentes Transfer Edge',
		coordinates: [-25.9461, 32.5825],
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		pressureScore: 93,
		primaryIssue: 'Transfer overflow and curb disorder',
		cityImpact: 'High risk of central spillback into Baixa and midtown access.'
	},
	{
		id: 'hotspot-machava',
		name: 'Machava Access Pocket',
		coordinates: [-25.9245, 32.5145],
		corridorIds: ['n4-matola'],
		pressureScore: 78,
		primaryIssue: 'Freight loading conflicts with commuter movement',
		cityImpact: 'Affects Matola inflow reliability and commercial dispatch timing.'
	},
	{
		id: 'hotspot-baixa',
		name: 'Baixa Curb Pressure',
		coordinates: [-25.9668, 32.5743],
		corridorIds: ['combatentes-spine', 'vinte-quatro-julho'],
		pressureScore: 74,
		primaryIssue: 'Stop drift and handoff friction',
		cityImpact: 'Reduces predictability for downtown access and short commercial runs.'
	},
	{
		id: 'hotspot-museu',
		name: 'Museu Interchange',
		coordinates: [-25.9642, 32.5959],
		corridorIds: ['vinte-quatro-julho', 'marginal', 'mao-tse-tung', 'julius-nyerere'],
		pressureScore: 69,
		primaryIssue: 'Transfer surge across civic and coastal movement',
		cityImpact: 'Shapes the resilience of the east-side network.'
	}
];

const CONSUMER_SCENARIOS: CommuterScenario[] = [
	{
		id: 'scenario-zimpeto-baixa',
		persona: 'Office commuter',
		title: 'Zimpeto to Baixa weekday commute',
		origin: 'Zimpeto',
		destination: 'Baixa',
		recurringNeed: 'Arrive before 08:00 without long transfer uncertainty.',
		recommendedDeparture: 'Leave between 06:10 and 06:35.',
		options: [
			{
				id: 'zimpeto-direct',
				title: 'Direct chapa into Baixa',
				modeMix: 'Chapa 005',
				departureWindow: '06:10-06:35',
				estimatedTravelMinutes: 48,
				reliability: 63,
				safety: 66,
				costMzn: 25,
				corridorIds: ['av-mocambique', 'combatentes-spine'],
				recommendationLabel: 'Best overall',
				summary: 'Fastest early option before Combatentes overflow peaks.'
			},
			{
				id: 'zimpeto-relief',
				title: 'Transfer via Museu relief',
				modeMix: 'Chapa 020 + short transfer',
				departureWindow: '06:35-07:00',
				estimatedTravelMinutes: 56,
				reliability: 71,
				safety: 72,
				costMzn: 30,
				corridorIds: ['av-mocambique', 'mao-tse-tung', 'vinte-quatro-julho'],
				recommendationLabel: 'Safer fallback',
				summary: 'Slightly longer, but less exposed to curb disorder in Baixa.'
			}
		]
	},
	{
		id: 'scenario-matola-shift',
		persona: 'Shift worker',
		title: 'Matola to central shift handoff',
		origin: 'Matola Gare',
		destination: 'Baixa / Museu',
		recurringNeed: 'Make early shift change with stable arrival timing.',
		recommendedDeparture: 'Leave before 05:55 when possible.',
		options: [
			{
				id: 'matola-direct',
				title: 'Direct Matola corridor run',
				modeMix: 'Chapa 015',
				departureWindow: '05:35-05:55',
				estimatedTravelMinutes: 44,
				reliability: 66,
				safety: 65,
				costMzn: 25,
				corridorIds: ['n4-matola', 'combatentes-spine'],
				recommendationLabel: 'Fastest if early',
				summary: 'Good before warehouse and commuter loading cycles overlap.'
			},
			{
				id: 'matola-bus',
				title: 'Express municipal fallback',
				modeMix: 'TPM-Matola',
				departureWindow: '06:00-06:25',
				estimatedTravelMinutes: 49,
				reliability: 74,
				safety: 73,
				costMzn: 30,
				corridorIds: ['n4-matola', 'vinte-quatro-julho'],
				recommendationLabel: 'Most stable',
				summary: 'More dependable when Machava loading pressure is rising.'
			}
		]
	},
	{
		id: 'scenario-costa-museu',
		persona: 'Student commuter',
		title: 'Costa do Sol to Museu campus trip',
		origin: 'Costa do Sol',
		destination: 'Museu',
		recurringNeed: 'Trade off speed, safety, and predictable arrival for morning classes.',
		recommendedDeparture: 'Leave between 06:45 and 07:10.',
		options: [
			{
				id: 'costa-julius',
				title: 'Steady inland route',
				modeMix: 'TPM-Costa via Julius Nyerere',
				departureWindow: '06:45-07:10',
				estimatedTravelMinutes: 29,
				reliability: 79,
				safety: 81,
				costMzn: 30,
				corridorIds: ['julius-nyerere'],
				recommendationLabel: 'Most predictable',
				summary: 'Best option when coastal conditions are unstable.'
			},
			{
				id: 'costa-marginal',
				title: 'Fast coastal run',
				modeMix: 'TPM-Costa via Marginal',
				departureWindow: '06:50-07:15',
				estimatedTravelMinutes: 24,
				reliability: 67,
				safety: 73,
				costMzn: 30,
				corridorIds: ['marginal'],
				recommendationLabel: 'Fastest when clear',
				summary: 'Shorter trip, but more exposed to weather and event volatility.'
			}
		]
	}
];

const BUSINESS_OPERATIONS: FleetOperation[] = [
	{
		id: 'ops-last-mile',
		name: 'Downtown last-mile dispatch',
		sector: 'Retail and delivery',
		vehicleCount: 22,
		activeMissions: 64,
		etaRisk: 71,
		costExposureMzn: 78000,
		corridorIds: ['n4-matola', 'combatentes-spine', 'vinte-quatro-julho'],
		primaryGoal: 'Protect same-day delivery windows into Baixa and civic zones.',
		status: 'Dispatch waves are being staggered around central curb pressure.'
	},
	{
		id: 'ops-cash',
		name: 'Cash-in-transit security runs',
		sector: 'Security and high-value transport',
		vehicleCount: 8,
		activeMissions: 11,
		etaRisk: 74,
		costExposureMzn: 56000,
		corridorIds: ['marginal', 'julius-nyerere', 'mao-tse-tung'],
		primaryGoal: 'Maintain safe, timed movement for high-risk urban transfers.',
		status: 'Route planners are biasing toward inland corridors while coastal drainage clears.'
	},
	{
		id: 'ops-field-service',
		name: 'Field service technicians',
		sector: 'Utilities and maintenance',
		vehicleCount: 14,
		activeMissions: 29,
		etaRisk: 43,
		costExposureMzn: 28000,
		corridorIds: ['av-mocambique', 'mao-tse-tung', 'julius-nyerere'],
		primaryGoal: 'Keep crews moving across residential and civic service windows.',
		status: 'Operations remain workable, but northbound morning buffers are being widened.'
	}
];

const GOVERNMENT_WORKFLOWS: GovernmentWorkflow[] = [
	{
		id: 'workflow-combatentes',
		title: 'Combatentes transfer management',
		owner: 'Traffic police + municipal mobility team',
		responseWindow: '0-20 min',
		objective: 'Reduce curb disorder before spillback reaches Baixa and midtown links.',
		nextAction: 'Deploy curb marshaling and redirect selected flows toward Mao Tse Tung.',
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		incidentIds: ['combatentes-overflow']
	},
	{
		id: 'workflow-marginal',
		title: 'Marginal drainage response',
		owner: 'Drainage and road operations',
		responseWindow: '20-45 min',
		objective: 'Keep coastal access open while preserving a stable fallback on Julius Nyerere.',
		nextAction: 'Clear the flood pocket and publish route guidance toward inland alternatives.',
		corridorIds: ['marginal', 'julius-nyerere'],
		incidentIds: ['marginal-flood-pocket']
	},
	{
		id: 'workflow-machava',
		title: 'Machava mixed-use access control',
		owner: 'Municipality + industrial stakeholders',
		responseWindow: 'This week',
		objective: 'Separate freight gate friction from commuter boarding demand.',
		nextAction: 'Pilot timed loading windows and formalize the boarding edge.',
		corridorIds: ['n4-matola'],
		incidentIds: ['machava-loading-friction']
	}
];

const RECOMMENDATIONS: Recommendation[] = [
	{
		id: 'rec-b2c-zimpeto-early',
		audience: 'b2c',
		priority: 'critical',
		title: 'Advance Zimpeto departures by 20 minutes',
		summary: 'Leaving before 06:40 avoids the sharpest transfer instability at Combatentes.',
		trigger: 'Combatentes curbside overflow',
		actionLabel: 'Leave earlier',
		rationale: 'The direct commuter corridor is still viable, but only before transfer spillback becomes dominant.',
		corridorIds: ['av-mocambique', 'combatentes-spine'],
		incidentIds: ['combatentes-overflow']
	},
	{
		id: 'rec-b2c-julius-fallback',
		audience: 'b2c',
		priority: 'high',
		title: 'Prefer Julius Nyerere over the Marginal',
		summary: 'The inland corridor is currently more reliable for east-side trips into Museu.',
		trigger: 'Marginal flood pocket',
		actionLabel: 'Use inland route',
		rationale: 'The coastal edge remains open but is showing weather-sensitive instability.',
		corridorIds: ['julius-nyerere', 'marginal'],
		incidentIds: ['marginal-flood-pocket']
	},
	{
		id: 'rec-b2c-matola-bus',
		audience: 'b2c',
		priority: 'moderate',
		title: 'Use TPM-Matola after 06:00',
		summary: 'When Machava loading builds, the municipal express becomes the steadier option.',
		trigger: 'Machava access pressure',
		actionLabel: 'Switch to TPM',
		rationale: 'Bus service is less exposed to dynamic stop drift around industrial access.',
		corridorIds: ['n4-matola', 'vinte-quatro-julho'],
		incidentIds: ['machava-loading-friction']
	},
	{
		id: 'rec-b2b-dispatch-buffer',
		audience: 'b2b',
		priority: 'critical',
		title: 'Shift downtown dispatch waves before 06:30',
		summary: 'Protect service levels before Combatentes and Baixa handoffs begin to cascade.',
		trigger: 'Central transfer pressure',
		actionLabel: 'Resequence dispatch',
		rationale: 'Small downtown disruptions are now creating outsized ETA loss in the core.',
		corridorIds: ['n4-matola', 'combatentes-spine', 'vinte-quatro-julho'],
		incidentIds: ['combatentes-overflow', 'baixa-curbside-drift']
	},
	{
		id: 'rec-b2b-avoid-marginal',
		audience: 'b2b',
		priority: 'high',
		title: 'Pull high-value runs off the Marginal',
		summary: 'Use Julius Nyerere or inland relief routes until drainage is stabilized.',
		trigger: 'Localized flooding',
		actionLabel: 'Reroute critical runs',
		rationale: 'The flood pocket raises timing risk and increases operational exposure for sensitive missions.',
		corridorIds: ['marginal', 'julius-nyerere', 'mao-tse-tung'],
		incidentIds: ['marginal-flood-pocket']
	},
	{
		id: 'rec-b2b-machava-window',
		audience: 'b2b',
		priority: 'moderate',
		title: 'Separate warehouse access from commuter peaks',
		summary: 'Gate activity around Machava is now the main driver of delay volatility on the Matola approach.',
		trigger: 'Machava loading friction',
		actionLabel: 'Stagger gate slots',
		rationale: 'Timed access windows reduce queue overlap with public movement.',
		corridorIds: ['n4-matola'],
		incidentIds: ['machava-loading-friction']
	},
	{
		id: 'rec-b2g-curb-control',
		audience: 'b2g',
		priority: 'critical',
		title: 'Deploy curb management at Combatentes now',
		summary: 'This is the main intervention point before central access degrades further.',
		trigger: 'Critical boarding overflow',
		actionLabel: 'Dispatch field team',
		rationale: 'The corridor cluster around Combatentes controls transfer discipline for multiple feeder routes.',
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		incidentIds: ['combatentes-overflow']
	},
	{
		id: 'rec-b2g-drainage',
		audience: 'b2g',
		priority: 'high',
		title: 'Stage drainage and traffic teams on the Marginal',
		summary: 'A localized flood pocket is threatening a corridor that acts as a coastal fallback.',
		trigger: 'Drainage issue',
		actionLabel: 'Open response playbook',
		rationale: 'Fast remediation preserves both shoreline access and network resilience.',
		corridorIds: ['marginal', 'julius-nyerere'],
		incidentIds: ['marginal-flood-pocket']
	},
	{
		id: 'rec-b2g-machava-formalize',
		audience: 'b2g',
		priority: 'moderate',
		title: 'Formalize the Machava boarding edge',
		summary: 'Mixed freight and commuter pressure is recurring often enough to justify a structured intervention.',
		trigger: 'Repeated access conflicts',
		actionLabel: 'Launch pilot',
		rationale: 'Operational separation here improves both industrial flow and commuter predictability.',
		corridorIds: ['n4-matola'],
		incidentIds: ['machava-loading-friction']
	}
];

export const MOVA_MOCK_DATA: MovaMockData = {
	platform: MOVA_PLATFORM,
	network: {
		corridors: MAPUTO_CORRIDORS,
		incidents: MAPUTO_INCIDENTS,
		hotspots: MAPUTO_HOTSPOTS
	},
	transit: {
		stops: MAPUTO_STOPS,
		routes: MAPUTO_TRANSIT_ROUTES
	},
	consumer: {
		scenarios: CONSUMER_SCENARIOS
	},
	business: {
		operations: BUSINESS_OPERATIONS
	},
	government: {
		snapshot: {
			controlRoomStatus: 'Monitoring central transfer pressure and coastal drainage pockets.',
			averageResponseMinutes: 18,
			corridorsUnderWatch: 4,
			openHotspots: 4,
			planningFocus: 'Formalize high-friction stop edges before the next peak cycle.'
		},
		workflows: GOVERNMENT_WORKFLOWS,
		infrastructurePriorities: [
			'Combatentes curb discipline and safer boarding zones',
			'Machava stop formalization linked to industrial access management',
			'Museu interchange curb turnover and transfer signage'
		]
	},
	intelligence: {
		recommendations: RECOMMENDATIONS
	}
};

export const MAPUTO_SEGMENTS = MAPUTO_CORRIDORS;
export const MAPUTO_PLATFORM_MODEL = MOVA_MOCK_DATA.platform;

const stopsByCorridor = groupByCorridor(MOVA_MOCK_DATA.transit.stops);
const incidentsByCorridor = groupByCorridor(MOVA_MOCK_DATA.network.incidents);
const routesByCorridor = groupByCorridor(MOVA_MOCK_DATA.transit.routes);
const recommendationsByCorridor = groupByCorridor(MOVA_MOCK_DATA.intelligence.recommendations);

function groupByCorridor<T extends { corridorIds: string[] }>(items: T[]): Map<string, T[]> {
	const grouped = new Map<string, T[]>();

	for (const item of items) {
		for (const corridorId of item.corridorIds) {
			const existing = grouped.get(corridorId) ?? [];
			existing.push(item);
			grouped.set(corridorId, existing);
		}
	}

	return grouped;
}

function intersects(left: string[], right: Set<string>) {
	return left.some((value) => right.has(value));
}

function formatCurrencyCompact(value: number) {
	if (value >= 1000) {
		const compact = value / 1000;
		const digits = compact >= 100 ? 0 : 1;
		return `MZN ${compact.toFixed(digits)}k`;
	}

	return `MZN ${value}`;
}

function getVisibleCorridorIds(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): Set<string> {
	return new Set(getVisibleCorridors(data, audience).map((corridor) => corridor.id));
}

export function getDashboardForAudience(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
) {
	return (
		data.platform.dashboards.find((dashboard) => dashboard.audience === audience) ??
		data.platform.dashboards[0]
	);
}

export function getVisibleCorridors(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): MobilityCorridor[] {
	return data.network.corridors
		.filter((corridor) => corridor.targetAudiences.includes(audience))
		.sort((left, right) => getCorridorPressureScore(right, data) - getCorridorPressureScore(left, data));
}

export function getVisibleStops(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): TransitStop[] {
	const visibleIds = getVisibleCorridorIds(data, audience);
	return data.transit.stops.filter((stop) => intersects(stop.corridorIds, visibleIds));
}

export function getVisibleIncidents(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): Incident[] {
	const visibleIds = getVisibleCorridorIds(data, audience);
	return data.network.incidents.filter((incident) => intersects(incident.corridorIds, visibleIds));
}

export function getHotspotsForAudience(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): HotspotCluster[] {
	const visibleIds = getVisibleCorridorIds(data, audience);
	return data.network.hotspots
		.filter((hotspot) => intersects(hotspot.corridorIds, visibleIds))
		.sort((left, right) => right.pressureScore - left.pressureScore);
}

export function getTransitRoutesForAudience(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): TransitRoute[] {
	const visibleIds = getVisibleCorridorIds(data, audience);
	return data.transit.routes.filter((route) => intersects(route.corridorIds, visibleIds));
}

export function getStopsForCorridor(corridor: MobilityCorridor, stops = stopsByCorridor): Stop[] {
	return stops.get(corridor.id) ?? [];
}

export function getIncidentsForCorridor(
	corridor: MobilityCorridor,
	incidents = incidentsByCorridor
): Incident[] {
	return incidents.get(corridor.id) ?? [];
}

export function getTransitRoutesForCorridor(
	corridor: MobilityCorridor,
	routes = routesByCorridor
): TransitRoute[] {
	return routes.get(corridor.id) ?? [];
}

export function getRecommendationsForAudience(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): Recommendation[] {
	return data.intelligence.recommendations
		.filter((recommendation) => recommendation.audience === audience)
		.sort((left, right) => priorityWeight[right.priority] - priorityWeight[left.priority]);
}

export function getRecommendationsForCorridor(
	corridor: MobilityCorridor,
	audience: Audience,
	recommendations = recommendationsByCorridor
): Recommendation[] {
	return (recommendations.get(corridor.id) ?? [])
		.filter((recommendation) => recommendation.audience === audience)
		.sort((left, right) => priorityWeight[right.priority] - priorityWeight[left.priority]);
}

export function getConsumerScenarios(data: MovaMockData = MOVA_MOCK_DATA): CommuterScenario[] {
	return data.consumer.scenarios;
}

export function getScenariosForCorridor(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): CommuterScenario[] {
	return data.consumer.scenarios.filter((scenario) =>
		scenario.options.some((option) => option.corridorIds.includes(corridor.id))
	);
}

export function getBusinessOperations(data: MovaMockData = MOVA_MOCK_DATA): FleetOperation[] {
	return data.business.operations;
}

export function getOperationsForCorridor(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): FleetOperation[] {
	return data.business.operations.filter((operation) => operation.corridorIds.includes(corridor.id));
}

export function getGovernmentWorkflows(data: MovaMockData = MOVA_MOCK_DATA): GovernmentWorkflow[] {
	return data.government.workflows;
}

export function getWorkflowsForCorridor(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): GovernmentWorkflow[] {
	return data.government.workflows.filter((workflow) => workflow.corridorIds.includes(corridor.id));
}

export function getCorridorPressureScore(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): number {
	const incidentWeight = getIncidentsForCorridor(corridor)
		.reduce((total, incident) => total + getIncidentWeight(incident.severity), 0);
	const crowdWeight = corridor.signalMix.crowdsourced * 1.3;
	const lowCoveragePenalty = (100 - corridor.metrics.stopCoverage) * 0.08;
	const reliabilityPenalty = (100 - corridor.metrics.reliability) * 0.35;
	const safetyPenalty = (100 - corridor.metrics.safetyScore) * 0.18;
	const rawScore =
		corridor.metrics.congestion * 0.42 +
		corridor.metrics.delay * 1.9 +
		crowdWeight +
		incidentWeight +
		lowCoveragePenalty +
		reliabilityPenalty +
		safetyPenalty;

	return Math.round(clamp(rawScore));
}

function getIncidentWeight(severity: IncidentSeverity) {
	if (severity === 'critical') return 10;
	if (severity === 'disruption') return 6;
	return 3;
}

export function getUrgencyFromScore(score: number): Urgency {
	if (score >= 85) return 'critical';
	if (score >= 68) return 'high';
	if (score >= 46) return 'moderate';
	return 'low';
}

export function getCorridorUrgency(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): Urgency {
	return getUrgencyFromScore(getCorridorPressureScore(corridor, data));
}

export function getAudienceKpis(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): KeyMetric[] {
	if (audience === 'b2c') {
		const scenarios = data.consumer.scenarios;
		const optionCount = scenarios.reduce((total, scenario) => total + scenario.options.length, 0);
		const avgReliability =
			scenarios.reduce(
				(total, scenario) =>
					total +
					scenario.options.reduce((sum, option) => sum + option.reliability, 0) /
						scenario.options.length,
				0
			) / scenarios.length;

		return [
			{
				label: 'Route options',
				value: `${optionCount}`,
				detail: 'Mocked commuter choices across core daily journeys'
			},
			{
				label: 'Transit lines',
				value: `${data.transit.routes.length}`,
				detail: 'Chapa and TPM services visible in the shared map'
			},
			{
				label: 'Live alerts',
				value: `${getVisibleIncidents(data, audience).length}`,
				detail: 'Current disruptions that affect trip decisions'
			},
			{
				label: 'Avg reliability',
				value: `${Math.round(avgReliability)}%`,
				detail: 'Expected predictability across recommended journey options'
			}
		];
	}

	if (audience === 'b2b') {
		const operations = data.business.operations;
		const vehicleCount = operations.reduce((total, operation) => total + operation.vehicleCount, 0);
		const missionCount = operations.reduce((total, operation) => total + operation.activeMissions, 0);
		const atRiskCount = operations.filter((operation) => operation.etaRisk >= 60).length;
		const costExposure = operations.reduce(
			(total, operation) => total + operation.costExposureMzn,
			0
		);

		return [
			{
				label: 'Active missions',
				value: `${missionCount}`,
				detail: 'Open business movements represented in the mock'
			},
			{
				label: 'Fleet vehicles',
				value: `${vehicleCount}`,
				detail: 'Vehicles exposed to corridor pressure and timing risk'
			},
			{
				label: 'At-risk ops',
				value: `${atRiskCount}`,
				detail: 'Operations with ETA risk above the current threshold'
			},
			{
				label: 'Cost exposure',
				value: formatCurrencyCompact(costExposure),
				detail: 'Estimated operating margin exposed to current network state'
			}
		];
	}

	const hotspotCount = getHotspotsForAudience(data, audience).length;
	return [
		{
			label: 'Hotspots',
			value: `${hotspotCount}`,
			detail: 'Pressure clusters currently under watch'
		},
		{
			label: 'Response time',
			value: `${data.government.snapshot.averageResponseMinutes} min`,
			detail: 'Average operational response time in the mock city state'
		},
		{
			label: 'Corridors watched',
			value: `${data.government.snapshot.corridorsUnderWatch}`,
			detail: 'Segments currently flagged for active monitoring'
		},
		{
			label: 'Priority actions',
			value: `${data.government.workflows.length}`,
			detail: 'Immediate coordination or planning workflows available'
		}
	];
}

export function getNetworkSignalMix(
	corridors: MobilityCorridor[] = MOVA_MOCK_DATA.network.corridors
): SignalMix {
	return corridors.reduce(
		(accumulator, corridor) => ({
			automated: accumulator.automated + corridor.signalMix.automated,
			crowdsourced: accumulator.crowdsourced + corridor.signalMix.crowdsourced,
			operator: accumulator.operator + corridor.signalMix.operator
		}),
		{ automated: 0, crowdsourced: 0, operator: 0 }
	);
}

export function getAudienceLabel(audience: Audience): string {
	if (audience === 'b2c') return 'Citizen';
	if (audience === 'b2b') return 'Business';
	return 'Government';
}

export function getUrgencyLabel(urgency: Urgency): string {
	if (urgency === 'critical') return 'Critical';
	if (urgency === 'high') return 'High';
	if (urgency === 'moderate') return 'Moderate';
	return 'Low';
}

export function getCorridorStateLabel(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): string {
	const score = getCorridorPressureScore(corridor, data);
	return `${getUrgencyLabel(getCorridorUrgency(corridor, data))} pressure · ${score}/100`;
}

export function getCorridorDetailLabel(corridor: MobilityCorridor): string {
	return `${corridor.metrics.travelTimeMinutes} min typical trip · ${corridor.metrics.liveVehicles} live probes · ${getIncidentsForCorridor(corridor).length} incidents`;
}

export function getCorridorSignalLabel(corridor: MobilityCorridor): string {
	return `${corridor.signalMix.automated} automated · ${corridor.signalMix.crowdsourced} crowd · ${corridor.signalMix.operator} operator`;
}

export function getConfidenceLabel(corridor: MobilityCorridor): string {
	return `${corridor.dataQuality.confidence}% confidence · ${corridor.dataQuality.freshnessMinutes} min freshness`;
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

export function getIncidentCategoryLabel(category: IncidentCategory): string {
	if (category === 'boarding') return 'Boarding pressure';
	if (category === 'flooding') return 'Flooding';
	if (category === 'safety') return 'Safety';
	if (category === 'access') return 'Access conflict';
	return 'Congestion';
}

export function getSignalSourceLabel(source: SignalSource): string {
	if (source === 'crowdsourced') return 'Crowd signal';
	if (source === 'operator') return 'Operator verification';
	return 'Automated probe';
}

export function getTransitModeLabel(mode: TransitMode): string {
	if (mode === 'bus') return 'TPM bus';
	return 'Chapa';
}
