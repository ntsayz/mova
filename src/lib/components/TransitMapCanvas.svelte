<script lang="ts">
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';
	import 'leaflet/dist/leaflet.css';
	import {
		getConfidenceLabel,
		getCorridorDetailLabel,
		getCorridorStateLabel,
		getCorridorUrgency,
		getIncidentSeverityLabel,
		getSignalSourceLabel,
		getStopStatusLabel,
		getVisibleCorridors,
		getVisibleIncidents,
		getVisibleStops
	} from '$lib/data/maputo-network';
	import type {
		Audience,
		Incident,
		MobilityCorridor,
		MovaMockData,
		SegmentGeometryMap,
		Stop,
		Urgency
	} from '$lib/types';
	import type {
		CircleMarker,
		LayerGroup,
		LatLngExpression,
		LeafletMouseEvent,
		Map as LeafletMap,
		PathOptions,
		Polyline,
		Renderer,
		TooltipOptions
	} from 'leaflet';

	type RouteLayerEntry = {
		base: Polyline;
		main: Polyline;
	};

	type StopLayerEntry = {
		marker: CircleMarker;
		stop: Stop;
	};

	type IncidentLayerEntry = {
		marker: CircleMarker;
		incident: Incident;
	};

	interface Props {
		data: MovaMockData;
		routeGeometries: SegmentGeometryMap;
		selectedAudience?: Audience;
		selectedId?: string | null;
	}

	const mapCenter: [number, number] = [-25.955, 32.59];

	let {
		data,
		routeGeometries,
		selectedAudience = $bindable<Audience>('b2c'),
		selectedId = $bindable<string | null>(null)
	}: Props = $props();

	const corridors = $derived.by(() => getVisibleCorridors(data, selectedAudience));
	const stops = $derived.by(() => getVisibleStops(data, selectedAudience));
	const incidents = $derived.by(() => getVisibleIncidents(data, selectedAudience));
	const selectedCorridor = $derived.by(() =>
		selectedId ? corridors.find((corridor) => corridor.id === selectedId) ?? null : null
	);

	let mapElement = $state<HTMLDivElement | null>(null);
	let map = $state<LeafletMap | null>(null);
	let leafletModule: typeof import('leaflet') | null = null;
	let routeLayer = $state<LayerGroup | null>(null);
	let signalLayer = $state<LayerGroup | null>(null);
	let routeBaseRenderer = $state<Renderer | null>(null);
	let routeMainRenderer = $state<Renderer | null>(null);
	let signalRenderer = $state<Renderer | null>(null);

	let routeEntries = new Map<string, RouteLayerEntry>();
	let stopEntries = new Map<string, StopLayerEntry>();
	let incidentEntries = new Map<string, IncidentLayerEntry>();
	let lastRouteKey = '';
	let lastSignalKey = '';
	let lastSelectionKey = '';
	let lastViewKey = '';

	const urgencyColors = {
		low: '#1d7a72',
		moderate: '#d79d2f',
		high: '#d76442',
		critical: '#9d2a2a'
	} as const satisfies Record<Urgency, string>;

	const stopColors = {
		confirmed: '#1f7f8a',
		dynamic: '#d58f26',
		interchange: '#17324c'
	} as const;

	const incidentColors = {
		advisory: '#c47d22',
		disruption: '#d65745',
		critical: '#8c1f1f'
	} as const;

	onMount(() => {
		if (!browser || !mapElement) return;

		let destroyed = false;
		const handleResize = () => {
			if (!map) return;
			map.invalidateSize();
			lastViewKey = '';
			syncMapView();
		};

		const init = async () => {
			const L = await import('leaflet');
			if (destroyed || !mapElement) return;

			leafletModule = L;
			map = L.map(mapElement, {
				attributionControl: true,
				zoomControl: false,
				preferCanvas: true,
				scrollWheelZoom: true,
				doubleClickZoom: true,
				zoomSnap: 0.5
			});

			createPanes(L, map);

			L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
				attribution: '&copy; OpenStreetMap contributors',
				maxZoom: 18,
				minZoom: 11
			}).addTo(map);

			routeLayer = L.layerGroup().addTo(map);
			signalLayer = L.layerGroup().addTo(map);

			map.on('click', () => {
				selectedId = null;
			});

			window.addEventListener('resize', handleResize);

			map.setView(mapCenter, 12.5, { animate: false });
			map.invalidateSize();
			lastRouteKey = '';
			lastSignalKey = '';
			lastSelectionKey = '';
			lastViewKey = '';
			syncRouteLayers();
			syncSignalLayers();
			syncSelectionState();
			syncMapView();
		};

		void init();

		return () => {
			destroyed = true;
			window.removeEventListener('resize', handleResize);
			lastRouteKey = '';
			lastSignalKey = '';
			lastSelectionKey = '';
			lastViewKey = '';
			routeEntries.clear();
			stopEntries.clear();
			incidentEntries.clear();
			map?.remove();
			map = null;
			routeLayer = null;
			signalLayer = null;
			routeBaseRenderer = null;
			routeMainRenderer = null;
			signalRenderer = null;
		};
	});

	$effect(() => {
		if (!map || !leafletModule || !routeLayer) return;
		syncRouteLayers();
	});

	$effect(() => {
		if (!map || !leafletModule || !signalLayer) return;
		syncSignalLayers();
	});

	$effect(() => {
		if (!map || !leafletModule) return;
		syncSelectionState();
	});

	$effect(() => {
		if (!map || !leafletModule) return;
		syncMapView();
	});

	function createPanes(L: typeof import('leaflet'), targetMap: LeafletMap) {
		targetMap.createPane('route-base');
		targetMap.getPane('route-base')!.style.zIndex = '410';

		targetMap.createPane('route-main');
		targetMap.getPane('route-main')!.style.zIndex = '420';

		targetMap.createPane('signal-layer');
		targetMap.getPane('signal-layer')!.style.zIndex = '430';

		routeBaseRenderer = L.canvas({ pane: 'route-base' }).addTo(targetMap);
		routeMainRenderer = L.canvas({ pane: 'route-main' }).addTo(targetMap);
		signalRenderer = L.canvas({ pane: 'signal-layer' }).addTo(targetMap);
	}

	function syncRouteLayers() {
		if (!leafletModule || !routeLayer) return;

		const routeKey = corridors
			.map((corridor) => {
				return `${corridor.id}:${getCorridorGeometry(corridor).length}:${getCorridorUrgency(corridor, data)}`;
			})
			.join('|');

		if (routeKey === lastRouteKey) return;
		lastRouteKey = routeKey;

		routeLayer.clearLayers();
		routeEntries = new Map<string, RouteLayerEntry>();

		for (const corridor of corridors) {
			const points = getCorridorGeometry(corridor);

			if (points.length < 2) continue;

			routeEntries.set(corridor.id, createRouteLayerEntry(corridor, points));
		}

		lastSelectionKey = '';
		lastViewKey = '';
		syncSelectionState();
		syncMapView();
	}

	function syncSignalLayers() {
		if (!leafletModule || !signalLayer) return;

		const signalKey = `${stops.map((stop) => stop.id).join('|')}::${incidents.map((incident) => incident.id).join('|')}`;

		if (signalKey === lastSignalKey) return;
		lastSignalKey = signalKey;

		signalLayer.clearLayers();
		stopEntries = new Map<string, StopLayerEntry>();
		incidentEntries = new Map<string, IncidentLayerEntry>();

		for (const stop of stops) {
			stopEntries.set(stop.id, createStopLayerEntry(stop));
		}

		for (const incident of incidents) {
			incidentEntries.set(incident.id, createIncidentLayerEntry(incident));
		}

		lastSelectionKey = '';
		syncSelectionState();
	}

	function syncSelectionState() {
		const selectionKey = selectedId ?? '';

		if (selectionKey === lastSelectionKey) return;
		lastSelectionKey = selectionKey;

		for (const corridorId of routeEntries.keys()) {
			applyRouteStyle(corridorId);
		}

		for (const stopId of stopEntries.keys()) {
			applyStopStyle(stopId);
		}

		for (const incidentId of incidentEntries.keys()) {
			applyIncidentStyle(incidentId);
		}
	}

	function syncMapView() {
		if (!map || !leafletModule) return;

		const targetCorridors = selectedCorridor ? [selectedCorridor] : corridors;
		const points = targetCorridors.flatMap((corridor) => getCorridorGeometry(corridor));
		const viewKey = `${selectedCorridor?.id ?? 'all'}:${targetCorridors.map((corridor) => corridor.id).join(',')}`;

		if (viewKey === lastViewKey || points.length < 2) return;

		const isInitialView = lastViewKey === '';
		lastViewKey = viewKey;

		map.fitBounds(leafletModule.latLngBounds(points), {
			animate: !isInitialView,
			duration: 0.45,
			maxZoom: selectedCorridor ? 14.6 : 13,
			...getViewPadding()
		});
	}

	function getViewPadding() {
		if (!map || !leafletModule) {
			return {
				paddingTopLeft: leafletModule?.point(24, 24),
				paddingBottomRight: leafletModule?.point(24, 24)
			};
		}

		const { x: width } = map.getSize();

		if (width >= 1200) {
			return {
				paddingTopLeft: leafletModule.point(420, 48),
				paddingBottomRight: leafletModule.point(380, 48)
			};
		}

		if (width >= 900) {
			return {
				paddingTopLeft: leafletModule.point(320, 48),
				paddingBottomRight: leafletModule.point(300, 48)
			};
		}

		return {
			paddingTopLeft: leafletModule.point(28, 28),
			paddingBottomRight: leafletModule.point(28, 260)
		};
	}

	function createRouteLayerEntry(
		corridor: MobilityCorridor,
		points: LatLngExpression[]
	): RouteLayerEntry {
		if (!routeLayer || !leafletModule) {
			throw new Error('Route layers must be initialized before rendering corridors.');
		}

		const urgency = getCorridorUrgency(corridor, data);
		const isSelected = selectedId === corridor.id;
		const weight = getWeight(urgency, isSelected);

		const base = leafletModule
			.polyline(points, {
				pane: 'route-base',
				renderer: routeBaseRenderer ?? undefined,
				color: 'rgba(252, 249, 242, 0.92)',
				weight: weight + 4,
				lineCap: 'round',
				lineJoin: 'round',
				opacity: 0.86
			})
			.addTo(routeLayer);

		const main = leafletModule
			.polyline(points, {
				...getPolylineStyle(urgency, weight, isSelected),
				pane: 'route-main',
				renderer: routeMainRenderer ?? undefined
			})
			.addTo(routeLayer);

		main.bindTooltip(buildRouteTooltip(corridor), {
			className: 'route-map-tooltip',
			direction: 'top',
			opacity: 1,
			offset: [0, -10],
			sticky: true
		} satisfies TooltipOptions);

		main.on('mouseover', () => {
			applyRouteHoverStyle(corridor.id);
		});

		main.on('mouseout', () => {
			applyRouteStyle(corridor.id);
		});

		main.on('click', (event: LeafletMouseEvent) => {
			event.originalEvent.stopPropagation();
			selectedId = corridor.id;
		});

		return { base, main };
	}

	function createStopLayerEntry(stop: Stop): StopLayerEntry {
		if (!signalLayer || !leafletModule) {
			throw new Error('Signal layers must be initialized before rendering stops.');
		}

		const marker = leafletModule
			.circleMarker(stop.coordinates, {
				pane: 'signal-layer',
				renderer: signalRenderer ?? undefined,
				radius: 5.5,
				color: '#fbfaf6',
				weight: 1.4,
				fillColor: stopColors[stop.status],
				fillOpacity: 0.8,
				opacity: 0.9
			})
			.addTo(signalLayer);

		marker.bindTooltip(buildStopTooltip(stop), {
			className: 'route-map-tooltip',
			direction: 'top',
			opacity: 1,
			offset: [0, -8],
			sticky: true
		} satisfies TooltipOptions);

		marker.on('click', (event: LeafletMouseEvent) => {
			event.originalEvent.stopPropagation();
			selectedId = stop.corridorIds[0] ?? null;
		});

		return { marker, stop };
	}

	function createIncidentLayerEntry(incident: Incident): IncidentLayerEntry {
		if (!signalLayer || !leafletModule) {
			throw new Error('Signal layers must be initialized before rendering incidents.');
		}

		const marker = leafletModule
			.circleMarker(incident.coordinates, {
				pane: 'signal-layer',
				renderer: signalRenderer ?? undefined,
				radius: 6,
				color: '#fff1ed',
				weight: 1.8,
				fillColor: incidentColors[incident.severity],
				fillOpacity: 0.86,
				opacity: 0.94
			})
			.addTo(signalLayer);

		marker.bindTooltip(buildIncidentTooltip(incident), {
			className: 'route-map-tooltip',
			direction: 'top',
			opacity: 1,
			offset: [0, -10],
			sticky: true
		} satisfies TooltipOptions);

		marker.on('click', (event: LeafletMouseEvent) => {
			event.originalEvent.stopPropagation();
			selectedId = incident.corridorIds[0] ?? null;
		});

		return { marker, incident };
	}

	function applyRouteStyle(corridorId: string) {
		const entry = routeEntries.get(corridorId);
		const corridor = corridors.find((item) => item.id === corridorId);

		if (!entry || !corridor) return;

		const urgency = getCorridorUrgency(corridor, data);
		const isSelected = selectedId === corridorId;
		const weight = getWeight(urgency, isSelected);

		entry.base.setStyle({
			color: 'rgba(252, 249, 242, 0.92)',
			weight: weight + 4,
			lineCap: 'round',
			lineJoin: 'round',
			opacity: isSelected ? 0.92 : 0.82
		});
		entry.main.setStyle(getPolylineStyle(urgency, weight, isSelected));

		if (isSelected) {
			entry.base.bringToFront();
			entry.main.bringToFront();
		}
	}

	function applyRouteHoverStyle(corridorId: string) {
		const entry = routeEntries.get(corridorId);
		const corridor = corridors.find((item) => item.id === corridorId);

		if (!entry || !corridor) return;

		const urgency = getCorridorUrgency(corridor, data);
		const isSelected = selectedId === corridorId;
		const weight = getWeight(urgency, isSelected);

		entry.main.setStyle({
			...getPolylineStyle(urgency, weight + 1, isSelected),
			opacity: 1
		});
		entry.main.bringToFront();
	}

	function applyStopStyle(stopId: string) {
		const entry = stopEntries.get(stopId);
		if (!entry) return;

		const isLinked = !selectedId || entry.stop.corridorIds.includes(selectedId);
		const radius = isLinked
			? entry.stop.status === 'interchange'
				? 7
				: 6
			: entry.stop.status === 'interchange'
				? 5.5
				: 4.5;

		entry.marker.setRadius(radius);
		entry.marker.setStyle({
			color: '#fbfaf6',
			weight: isLinked ? 1.6 : 1,
			fillColor: stopColors[entry.stop.status],
			fillOpacity: isLinked ? 0.82 : 0.22,
			opacity: isLinked ? 0.95 : 0.28
		});

		if (isLinked) {
			entry.marker.bringToFront();
		}
	}

	function applyIncidentStyle(incidentId: string) {
		const entry = incidentEntries.get(incidentId);
		if (!entry) return;

		const isLinked = !selectedId || entry.incident.corridorIds.includes(selectedId);
		entry.marker.setRadius(isLinked ? 6.8 : 5);
		entry.marker.setStyle({
			color: '#fff1ed',
			weight: isLinked ? 2 : 1.4,
			fillColor: incidentColors[entry.incident.severity],
			fillOpacity: isLinked ? 0.9 : 0.34,
			opacity: isLinked ? 0.96 : 0.3
		});

		if (isLinked) {
			entry.marker.bringToFront();
		}
	}

	function getWeight(urgency: Urgency, isSelected: boolean) {
		if (urgency === 'critical') return isSelected ? 9 : 7.5;
		if (urgency === 'high') return isSelected ? 8 : 6.5;
		if (urgency === 'moderate') return isSelected ? 7 : 5.5;
		return isSelected ? 6 : 4.5;
	}

	function getPolylineStyle(urgency: Urgency, weight: number, isSelected: boolean): PathOptions {
		return {
			color: urgencyColors[urgency],
			weight,
			lineCap: 'round',
			lineJoin: 'round',
			opacity: isSelected ? 1 : 0.9
		};
	}

	function buildRouteTooltip(corridor: MobilityCorridor) {
		return `
			<div class="route-tooltip-shell">
				<div class="route-tooltip-kicker">${corridor.serviceProfile}</div>
				<div class="route-tooltip-name">${corridor.name}</div>
				<div class="route-tooltip-zone">${corridor.zone}</div>
				<div class="route-tooltip-state">${getCorridorStateLabel(corridor, data)}</div>
				<div class="route-tooltip-detail">${getCorridorDetailLabel(corridor)}</div>
				<div class="route-tooltip-detail">${getConfidenceLabel(corridor)}</div>
				<div class="route-tooltip-detail">${corridor.audienceNotes[selectedAudience]}</div>
			</div>
		`;
	}

	function buildStopTooltip(stop: Stop) {
		const routeCodes = data.transit.routes
			.filter((route) => stop.transitRouteIds.includes(route.id))
			.map((route) => route.code)
			.join(' · ');

		return `
			<div class="route-tooltip-shell">
				<div class="route-tooltip-kicker">${getStopStatusLabel(stop.status)}</div>
				<div class="route-tooltip-name">${stop.name}</div>
				<div class="route-tooltip-detail">${stop.confidence}% confidence</div>
				<div class="route-tooltip-detail">${routeCodes || 'No mapped lines'}</div>
				<div class="route-tooltip-detail">${stop.note}</div>
			</div>
		`;
	}

	function buildIncidentTooltip(incident: Incident) {
		const audienceImpact = incident.audienceImpact[selectedAudience] ?? incident.responseGuidance;

		return `
			<div class="route-tooltip-shell">
				<div class="route-tooltip-kicker">${getIncidentSeverityLabel(incident.severity)}</div>
				<div class="route-tooltip-name">${incident.title}</div>
				<div class="route-tooltip-detail">${getSignalSourceLabel(incident.source)} · ${incident.reportedMinutesAgo} min ago</div>
				<div class="route-tooltip-detail">${incident.summary}</div>
				<div class="route-tooltip-detail">${audienceImpact}</div>
			</div>
		`;
	}

	function getCorridorGeometry(corridor: MobilityCorridor): LatLngExpression[] {
		return (routeGeometries[corridor.id] ?? corridor.routeWaypoints) as LatLngExpression[];
	}
</script>

<div bind:this={mapElement} class="route-map"></div>

<style>
	.route-map {
		position: relative;
		z-index: 0;
		height: 100dvh;
		width: 100%;
	}

	:global(.leaflet-container) {
		background:
			radial-gradient(circle at top left, rgba(227, 196, 152, 0.22), transparent 36%),
			linear-gradient(180deg, #ece6dd 0%, #d9e2dd 100%);
		font-family:
			'Suisse Intl', 'Avenir Next', 'Segoe UI', 'Helvetica Neue', sans-serif;
	}

	:global(.route-map-tooltip .leaflet-tooltip-content) {
		margin: 0;
	}

	:global(.route-map-tooltip) {
		border: 0;
		border-radius: 18px;
		box-shadow: 0 16px 44px rgba(17, 34, 52, 0.18);
		background: rgba(252, 249, 242, 0.96);
		color: #112234;
		padding: 0;
	}

	:global(.route-map-tooltip:before) {
		display: none;
	}

	:global(.route-tooltip-shell) {
		display: grid;
		gap: 4px;
		max-width: 260px;
		padding: 12px 14px;
	}

	:global(.route-tooltip-kicker) {
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #7a6851;
	}

	:global(.route-tooltip-name) {
		font-size: 0.95rem;
		font-weight: 700;
		line-height: 1.2;
	}

	:global(.route-tooltip-zone),
	:global(.route-tooltip-state),
	:global(.route-tooltip-detail) {
		font-size: 0.82rem;
		line-height: 1.45;
		color: #51606d;
	}
</style>
