import type { CongestionZone, LiveVehicle } from '$lib/types';
import { MAPUTO_CORRIDORS, MAPUTO_INCIDENTS } from './maputo-network';

// --- STATE 1: SEM MOVA (Problem) ---
// Overloaded N4 Corridor, heavy red congestion, high delays

export const STATE1_CORRIDORS = MAPUTO_CORRIDORS.map((corridor) => {
	if (corridor.id === 'av-mocambique' || corridor.id === 'n4-matola') {
		return {
			...corridor,
			metrics: {
				...corridor.metrics,
				congestion: 98,
				delay: 45,
				speed: 8,
				stopCoverage: 40,
				travelTimeMinutes: 85,
				reliability: 20,
				safetyScore: 35
			},
			signalMix: { automated: 2, crowdsourced: 25, operator: 1 },
			dataQuality: { confidence: 60, freshnessMinutes: 15 }
		};
	}
	// Make other corridors artificially "quiet" — everyone takes the congested main route
	return {
		...corridor,
		metrics: {
			...corridor.metrics,
			congestion: 10,
			delay: 0,
			speed: 60,
			liveVehicles: 0,
			travelTimeMinutes: 10,
			reliability: 95,
			safetyScore: 90
		},
		signalMix: { automated: 0, crowdsourced: 0, operator: 0 }
	};
});

export const STATE1_INCIDENTS = MAPUTO_INCIDENTS.map((inc) => ({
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

export const STATE2_CORRIDORS = MAPUTO_CORRIDORS.map((corridor) => {
	return {
		...corridor,
		metrics: {
			...corridor.metrics,
			congestion: 40,
			delay: 5,
			speed: 35,
			stopCoverage: 95,
			travelTimeMinutes: 18,
			reliability: 92,
			safetyScore: 88
		},
		signalMix: { automated: 40, crowdsourced: 15, operator: 10 },
		dataQuality: { confidence: 95, freshnessMinutes: 1 }
	};
});

export const STATE2_INCIDENTS = MAPUTO_INCIDENTS.map((inc) => ({
	...inc,
	severity: 'advisory' as const
})).slice(0, 2);

export const STATE2_CONGESTION_ZONES: CongestionZone[] = [
	{ id: 'matola-crush', coordinates: [-25.921, 32.455], radius: 300, intensity: 'moderate' },
	{ id: 'zimpeto-jam', coordinates: [-25.879, 32.543], radius: 400, intensity: 'moderate' }
];

export const STATE2_VEHICLES: LiveVehicle[] = [
	{ id: 'v1', coordinates: [-25.921, 32.455], segmentId: 'n4-matola', heading: 90 },
	{ id: 'v2', coordinates: [-25.9196, 32.4795], segmentId: 'n4-matola', heading: 85 },
	{ id: 'v3', coordinates: [-25.9218, 32.5075], segmentId: 'n4-matola', heading: 95 },
	{ id: 'v4', coordinates: [-25.9318, 32.5397], segmentId: 'n4-matola', heading: 100 },
	{ id: 'v5', coordinates: [-25.879, 32.543], segmentId: 'av-mocambique', heading: 180 },
	{ id: 'v6', coordinates: [-25.9031, 32.5579], segmentId: 'av-mocambique', heading: 170 },
	{ id: 'v7', coordinates: [-25.918, 32.642], segmentId: 'marginal', heading: 210 },
	{ id: 'v8', coordinates: [-25.9435, 32.6175], segmentId: 'marginal', heading: 220 },
	{ id: 'v9', coordinates: [-25.969, 32.572], segmentId: 'vinte-quatro-julho', heading: 90 },
	{ id: 'v10', coordinates: [-25.964, 32.596], segmentId: 'vinte-quatro-julho', heading: 90 }
];
