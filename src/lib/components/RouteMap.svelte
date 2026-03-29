<script lang="ts">
	import NetworkInsightPanel from '$lib/components/NetworkInsightPanel.svelte';
	import TransitMapCanvas from '$lib/components/TransitMapCanvas.svelte';
	import {
		MAPUTO_INCIDENTS,
		MAPUTO_PLATFORM_MODEL,
		MAPUTO_SEGMENTS,
		MAPUTO_STOPS
	} from '$lib/data/maputo-network';
	import type { SegmentGeometryMap } from '$lib/types';

	interface Props {
		routeGeometries: SegmentGeometryMap;
	}

	let { routeGeometries }: Props = $props();
	let selectedId = $state<string | null>(null);
</script>

<div class="workspace">
	<TransitMapCanvas
		bind:selectedId
		{routeGeometries}
		segments={MAPUTO_SEGMENTS}
		stops={MAPUTO_STOPS}
		incidents={MAPUTO_INCIDENTS}
	/>

	<NetworkInsightPanel
		bind:selectedId
		platformModel={MAPUTO_PLATFORM_MODEL}
		segments={MAPUTO_SEGMENTS}
		stops={MAPUTO_STOPS}
		incidents={MAPUTO_INCIDENTS}
	/>
</div>

<style>
	.workspace {
		position: relative;
		height: 100dvh;
		width: 100%;
		overflow: hidden;
		isolation: isolate;
	}

	.workspace :global(.overlay-shell) {
		z-index: 1000;
	}
</style>
