import type { Segment, Urgency } from '$lib/types';

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

export const MAPUTO_SEGMENTS: Segment[] = [
	{
		id: 'av-mocambique',
		name: 'Av. de Moçambique',
		zone: 'Zimpeto -> Combatentes',
		routeWaypoints: [
			[-25.879, 32.543],
			[-25.9031, 32.5579],
			[-25.9311, 32.5743],
			[-25.946, 32.582]
		],
		metrics: { speed: 16, congestion: 91, delay: 18 }
	},
	{
		id: 'n4-matola',
		name: 'N4 / Entrada da Matola',
		zone: 'Matola Gare -> Machava',
		routeWaypoints: [
			[-25.921, 32.455],
			[-25.9196, 32.4795],
			[-25.9218, 32.5075],
			[-25.9318, 32.5397]
		],
		metrics: { speed: 22, congestion: 76, delay: 12 }
	},
	{
		id: 'guerra-popular',
		name: 'Av. Guerra Popular',
		zone: 'Combatentes -> Baixa',
		routeWaypoints: [
			[-25.946, 32.582],
			[-25.9557, 32.5788],
			[-25.969, 32.572]
		],
		metrics: { speed: 19, congestion: 83, delay: 14 }
	},
	{
		id: 'vinte-quatro-julho',
		name: 'Av. 24 de Julho',
		zone: 'Baixa -> Museu',
		routeWaypoints: [
			[-25.969, 32.572],
			[-25.9677, 32.5751],
			[-25.964, 32.596]
		],
		metrics: { speed: 31, congestion: 57, delay: 7 }
	},
	{
		id: 'marginal',
		name: 'Av. da Marginal',
		zone: 'Costa do Sol -> Museu',
		routeWaypoints: [
			[-25.918, 32.642],
			[-25.9435, 32.6175],
			[-25.964, 32.596]
		],
		metrics: { speed: 38, congestion: 43, delay: 4 }
	},
	{
		id: 'mao-tse-tung',
		name: 'Av. Mao Tsé Tung',
		zone: 'Combatentes -> Museu',
		routeWaypoints: [
			[-25.946, 32.582],
			[-25.9537, 32.5914],
			[-25.964, 32.596]
		],
		metrics: { speed: 26, congestion: 67, delay: 9 }
	},
	{
		id: 'julius-nyerere',
		name: 'Av. Julius Nyerere',
		zone: 'Museu -> Costa do Sol',
		routeWaypoints: [
			[-25.964, 32.596],
			[-25.9504, 32.6127],
			[-25.9313, 32.6328],
			[-25.918, 32.642]
		],
		metrics: { speed: 33, congestion: 48, delay: 5 }
	}
];

export function getRouteScore(segment: Segment): number {
	return clamp(segment.metrics.congestion);
}

export function getUrgencyFromScore(score: number): Urgency {
	if (score >= 82) return 'crítico';
	if (score >= 68) return 'alto';
	if (score >= 48) return 'médio';
	return 'baixo';
}

export function getRouteUrgency(segment: Segment): Urgency {
	return getUrgencyFromScore(getRouteScore(segment));
}

export function getRouteStateLabel(segment: Segment): string {
	return `${getRouteScore(segment)}% pressão`;
}

export function getRouteDetailLabel(segment: Segment): string {
	return `${segment.metrics.speed} km/h · +${segment.metrics.delay} min`;
}
