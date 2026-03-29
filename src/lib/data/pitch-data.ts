import type { CongestionZone, LiveVehicle } from '$lib/types';
import { MAPUTO_SEGMENTS, MAPUTO_INCIDENTS } from './maputo-network';

// --- STATE 1: SEM MOVA (Problem) ---
// Overloaded N4 Corridor, heavy red congestion, high delays

export const STATE1_SEGMENTS = MAPUTO_SEGMENTS.map(segment => {
	if (segment.id === 'av-mocambique' || segment.id === 'n4-matola') {
		return {
			...segment,
			metrics: { ...segment.metrics, congestion: 98, delay: 45, speed: 8, stopCoverage: 40 },
			signalMix: { automated: 2, crowdsourced: 25, operator: 1 },
			dataQuality: { confidence: 60, freshnessMinutes: 15 }
		};
	}
	// Make other corridors artificially "quiet" visually because everyone takes the main congested route
	return {
		...segment,
		metrics: { ...segment.metrics, congestion: 10, delay: 0, speed: 60 },
		signalMix: { automated: 0, crowdsourced: 0, operator: 0 }
	};
});

export const STATE1_INCIDENTS = MAPUTO_INCIDENTS.map(inc => ({
	...inc,
	severity: 'critical' as const
}));

export const STATE1_CONGESTION_ZONES: CongestionZone[] = [
	{ id: 'matola-crush', coordinates: [-25.921, 32.455], radius: 1200, intensity: 'heavy' },
	{ id: 'machava-bottleneck', coordinates: [-25.9248, 32.514], radius: 1500, intensity: 'heavy' },
	{ id: 'zimpeto-jam', coordinates: [-25.879, 32.543], radius: 1800, intensity: 'heavy' }
];

export const STATE1_VEHICLES: LiveVehicle[] = []; // No visibility over vehicles


// --- STATE 2: COM MOVA (Solution) ---
// Distributed flow, green/blue colors, visible vehicles

export const STATE2_SEGMENTS = MAPUTO_SEGMENTS.map(segment => {
	// Everything becomes healthier because routes distribute
	return {
		...segment,
		metrics: { ...segment.metrics, congestion: 40, delay: 5, speed: 35, stopCoverage: 95 },
		signalMix: { automated: 40, crowdsourced: 15, operator: 10 },
		dataQuality: { confidence: 95, freshnessMinutes: 1 }
	};
});

// Incidents are resolved or downgraded
export const STATE2_INCIDENTS = MAPUTO_INCIDENTS.map(inc => ({
	...inc,
	severity: 'advisory' as const
})).slice(0, 2); // Show fewer incidents

// Smaller, resolved congestion zones
export const STATE2_CONGESTION_ZONES: CongestionZone[] = [
	{ id: 'matola-crush', coordinates: [-25.921, 32.455], radius: 300, intensity: 'moderate' },
	{ id: 'zimpeto-jam', coordinates: [-25.879, 32.543], radius: 400, intensity: 'moderate' }
];

// Many live vehicles tracking gracefully
export const STATE2_VEHICLES: LiveVehicle[] = [
	{ id: 'v1', coordinates: [-25.921, 32.455], segmentId: 'n4-matola', heading: 90 },
	{ id: 'v2', coordinates: [-25.9196, 32.4795], segmentId: 'n4-matola', heading: 85 },
	{ id: 'v3', coordinates: [-25.9218, 32.5075], segmentId: 'n4-matola', heading: 95 },
	{ id: 'v4', coordinates: [-25.9318, 32.5397], segmentId: 'n4-matola', heading: 100 },
	
	// Av Mocambique
	{ id: 'v5', coordinates: [-25.879, 32.543], segmentId: 'av-mocambique', heading: 180 },
	{ id: 'v6', coordinates: [-25.9031, 32.5579], segmentId: 'av-mocambique', heading: 170 },
	
	// Marginal (Alternative distributed route)
	{ id: 'v7', coordinates: [-25.918, 32.642], segmentId: 'marginal', heading: 210 },
	{ id: 'v8', coordinates: [-25.9435, 32.6175], segmentId: 'marginal', heading: 220 },
	
	// Downtown
	{ id: 'v9', coordinates: [-25.969, 32.572], segmentId: 'vinte-quatro-julho', heading: 90 },
	{ id: 'v10', coordinates: [-25.964, 32.596], segmentId: 'vinte-quatro-julho', heading: 90 }
];

// --- STATE 3: DASHBOARD B2B ---
export const DASHBOARD_METRICS_PT = {
	title: 'Inteligência de Mobilidade Maputo',
	strapline: 'Uma camâda operacional partilhada para chapas, equipas municipais e operadores logísticos.',
	summary: 'Plataforma que combina dados de telemetria, relatos da comunidade e verificação operacional para mapear corredores e reduzir congestionamentos em tempo real.',
	
	stats: {
		trackedCorridors: 'Corredores seguidos',
		mappedStops: 'Paragens mapeadas',
		liveVehicles: 'Veículos monitorizados',
		activeAlerts: 'Alertas ativos'
	},
	
	sections: {
		goTtoMarket: 'Ir para o Mercado',
		productSurface: 'Superfície do Produto',
		prioritizedRoute: 'Fila de Corredores'
	}
};
