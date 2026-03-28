<script lang="ts">
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';
	import 'leaflet/dist/leaflet.css';
	import {
		MAPUTO_SEGMENTS,
		getRouteDetailLabel,
		getRouteStateLabel,
		getRouteUrgency
	} from '$lib/data/maputo-network';
	import type { Segment, SegmentGeometryMap, Urgency } from '$lib/types';
	import type {
		LayerGroup,
		LatLngExpression,
		Map as LeafletMap,
		PathOptions,
		Polyline,
		TooltipOptions
	} from 'leaflet';

	type RouteLayerEntry = {
		base: Polyline;
		main: Polyline;
	};

	interface Props {
		routeGeometries: SegmentGeometryMap;
	}

	const segments = MAPUTO_SEGMENTS;
	const segmentById = new Map(segments.map((segment) => [segment.id, segment] as const));
	const mapCenter: [number, number] = [-25.955, 32.59];

	let { routeGeometries }: Props = $props();

	let selectedId = $state<string | null>(null);
	const selectedSegment = $derived.by(
		() => (selectedId ? segmentById.get(selectedId) ?? null : null)
	);

	let mapElement = $state<HTMLDivElement | null>(null);
	let map = $state<LeafletMap | null>(null);
	let leafletModule: typeof import('leaflet') | null = null;
	let routeLayer = $state<LayerGroup | null>(null);

	let routeEntries = new Map<string, RouteLayerEntry>();
	let lastRouteKey = '';
	let lastSelectionKey = '';
	let lastViewKey = '';

	const urgencyColors = {
		baixo: '#2b6d68',
		médio: '#d9822b',
		alto: '#d45252',
		crítico: '#8f1d1d'
	} as const satisfies Record<Urgency, string>;

	onMount(() => {
		if (!browser || !mapElement) return;

		let destroyed = false;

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

			map.on('click', () => {
				selectedId = null;
			});

			map.setView(mapCenter, 12.5, { animate: false });
			map.invalidateSize();
			lastRouteKey = '';
			lastSelectionKey = '';
			lastViewKey = '';
			syncRouteLayers();
			syncSelectionState();
			syncMapView();
		};

		void init();

		return () => {
			destroyed = true;
			lastRouteKey = '';
			lastSelectionKey = '';
			lastViewKey = '';
			routeEntries.clear();
			map?.remove();
			map = null;
			routeLayer = null;
		};
	});

	$effect(() => {
		if (!map || !leafletModule || !routeLayer) return;
		syncRouteLayers();
	});

	$effect(() => {
		if (!map || !leafletModule || !routeLayer) return;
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

		L.canvas({ pane: 'route-base' }).addTo(targetMap);
		L.canvas({ pane: 'route-main' }).addTo(targetMap);
	}

	function syncRouteLayers() {
		if (!leafletModule || !routeLayer) return;

		const routeKey = segments
			.map((segment) => `${segment.id}:${getSegmentGeometry(segment).length}`)
			.join('|');

		if (routeKey === lastRouteKey) return;
		lastRouteKey = routeKey;

		routeLayer.clearLayers();
		routeEntries = new Map<string, RouteLayerEntry>();

		for (const segment of segments) {
			const points = getSegmentGeometry(segment);

			if (points.length < 2) {
				continue;
			}

			routeEntries.set(segment.id, createRouteLayerEntry(segment, points));
		}

		lastSelectionKey = '';
		lastViewKey = '';
		syncSelectionState();
		syncMapView();
	}

	function syncSelectionState() {
		const selectionKey = selectedId ?? '';

		if (selectionKey === lastSelectionKey) return;
		lastSelectionKey = selectionKey;

		for (const segmentId of routeEntries.keys()) {
			applyRouteStyle(segmentId);
		}
	}

	function syncMapView() {
		if (!map || !leafletModule) return;

		const targetSegments = selectedSegment ? [selectedSegment] : segments;
		const points = targetSegments.flatMap((segment) => getSegmentGeometry(segment));
		const viewKey = `${selectedSegment?.id ?? 'all'}:${targetSegments.map((segment) => segment.id).join(',')}`;

		if (viewKey === lastViewKey || points.length < 2) return;

		const isInitialView = lastViewKey === '';
		lastViewKey = viewKey;

		map.fitBounds(leafletModule.latLngBounds(points), {
			animate: !isInitialView,
			duration: 0.45,
			maxZoom: selectedSegment ? 14.5 : 13,
			paddingTopLeft: leafletModule.point(36, 36),
			paddingBottomRight: leafletModule.point(36, 36)
		});
	}

	function createRouteLayerEntry(segment: Segment, points: LatLngExpression[]): RouteLayerEntry {
		if (!routeLayer || !leafletModule) {
			throw new Error('Route layers must be initialized before rendering routes.');
		}

		const urgency = getRouteUrgency(segment);
		const isSelected = selectedId === segment.id;
		const weight = getWeight(urgency, isSelected);

		const base = leafletModule
			.polyline(points, {
				pane: 'route-base',
				color: 'rgba(255,255,255,0.88)',
				weight: weight + 4,
				lineCap: 'round',
				lineJoin: 'round',
				opacity: 0.78
			})
			.addTo(routeLayer);

		const main = leafletModule
			.polyline(points, {
				...getPolylineStyle(urgency, weight, isSelected),
				pane: 'route-main'
			})
			.addTo(routeLayer);

		main.bindTooltip(buildRouteTooltip(segment), {
			className: 'route-map-tooltip',
			direction: 'top',
			opacity: 1,
			offset: [0, -10],
			sticky: true
		} satisfies TooltipOptions);

		main.on('mouseover', () => {
			applyRouteHoverStyle(segment.id);
		});

		main.on('mouseout', () => {
			applyRouteStyle(segment.id);
		});

		main.on('click', (event) => {
			event.originalEvent.stopPropagation();
			selectedId = segment.id;
		});

		return { base, main };
	}

	function applyRouteStyle(segmentId: string) {
		const entry = routeEntries.get(segmentId);
		const segment = segmentById.get(segmentId);

		if (!entry || !segment) return;

		const urgency = getRouteUrgency(segment);
		const isSelected = selectedId === segmentId;
		const weight = getWeight(urgency, isSelected);

		entry.base.setStyle({
			color: 'rgba(255,255,255,0.88)',
			weight: weight + 4,
			lineCap: 'round',
			lineJoin: 'round',
			opacity: 0.78
		});
		entry.main.setStyle(getPolylineStyle(urgency, weight, isSelected));

		if (isSelected) {
			entry.main.bringToFront();
		}
	}

	function applyRouteHoverStyle(segmentId: string) {
		const entry = routeEntries.get(segmentId);
		const segment = segmentById.get(segmentId);

		if (!entry || !segment) return;

		const urgency = getRouteUrgency(segment);
		const isSelected = selectedId === segmentId;
		const weight = getWeight(urgency, isSelected);

		entry.main.setStyle({
			...getPolylineStyle(urgency, weight + 1, isSelected),
			opacity: 1
		});
		entry.main.bringToFront();
	}

	function getWeight(urgency: Urgency, isSelected: boolean) {
		if (urgency === 'crítico') return isSelected ? 9 : 7.5;
		if (urgency === 'alto') return isSelected ? 8 : 6.5;
		if (urgency === 'médio') return isSelected ? 7 : 5.5;
		return isSelected ? 6 : 4.5;
	}

	function getPolylineStyle(urgency: Urgency, weight: number, isSelected: boolean): PathOptions {
		return {
			color: urgencyColors[urgency],
			weight,
			lineCap: 'round',
			lineJoin: 'round',
			opacity: isSelected ? 1 : 0.92
		};
	}

	function buildRouteTooltip(segment: Segment) {
		return `
			<div class="route-tooltip-shell">
				<div class="route-tooltip-zone">${segment.zone}</div>
				<div class="route-tooltip-name">${segment.name}</div>
				<div class="route-tooltip-state">${getRouteStateLabel(segment)}</div>
				<div class="route-tooltip-detail">${getRouteDetailLabel(segment)}</div>
			</div>
		`;
	}

	function getSegmentGeometry(segment: Segment): LatLngExpression[] {
		return (routeGeometries[segment.id] ?? segment.routeWaypoints) as LatLngExpression[];
	}
</script>

<div bind:this={mapElement} class="route-map"></div>

<style>
	.route-map {
		height: 100dvh;
		width: 100%;
	}

	:global(.leaflet-container) {
		background: #d5e0df;
		font-family:
			'Suisse Intl', 'Avenir Next', 'Segoe UI', 'Helvetica Neue', 'Arial Nova', sans-serif;
	}

	:global(.leaflet-tile) {
		filter: grayscale(1) saturate(0.18) contrast(0.92) brightness(1.08);
	}

	:global(.route-map-tooltip) {
		border: 0;
		border-radius: 16px;
		box-shadow: 0 18px 44px rgba(15, 23, 42, 0.18);
		background: rgba(255, 255, 255, 0.96);
		color: #102033;
	}

	:global(.route-map-tooltip::before) {
		display: none;
	}

	:global(.route-map-tooltip .leaflet-tooltip-content) {
		margin: 0;
	}

	:global(.route-tooltip-shell) {
		min-width: 168px;
		padding: 10px 12px;
	}

	:global(.route-tooltip-zone) {
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.22em;
		color: #64748b;
	}

	:global(.route-tooltip-name) {
		margin-top: 6px;
		font-size: 14px;
		font-weight: 600;
	}

	:global(.route-tooltip-state) {
		margin-top: 6px;
		font-size: 12px;
		color: #102033;
	}

	:global(.route-tooltip-detail) {
		margin-top: 4px;
		font-size: 12px;
		color: #64748b;
	}

	:global(.leaflet-control-attribution) {
		border-radius: 999px;
		margin: 12px;
		padding: 2px 8px;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
		background: rgba(255, 255, 255, 0.84);
	}
</style>
