<script lang="ts">
	import NetworkInsightPanel from '$lib/components/NetworkInsightPanel.svelte';
	import TransitMapCanvas from '$lib/components/TransitMapCanvas.svelte';
	import {
		MOVA_MOCK_DATA,
		getDashboardForAudience,
		getVisibleCorridors
	} from '$lib/data/maputo-network';
	import type { Audience, SegmentGeometryMap } from '$lib/types';

	interface Props {
		routeGeometries: SegmentGeometryMap;
	}

	const initialAudience: Audience = 'b2c';

	let { routeGeometries }: Props = $props();
	let selectedAudience = $state<Audience>(initialAudience);
	let selectedId = $state<string | null>(
		getDashboardForAudience(MOVA_MOCK_DATA, initialAudience).defaultCorridorId
	);
	let previousAudience: Audience = initialAudience;

	const visibleCorridors = $derived.by(() => getVisibleCorridors(MOVA_MOCK_DATA, selectedAudience));

	$effect(() => {
		const visibleIds = new Set(visibleCorridors.map((corridor) => corridor.id));

		if (selectedAudience !== previousAudience) {
			previousAudience = selectedAudience;
			selectedId = getDashboardForAudience(MOVA_MOCK_DATA, selectedAudience).defaultCorridorId;
			return;
		}

		if (selectedId && !visibleIds.has(selectedId)) {
			selectedId = visibleCorridors[0]?.id ?? null;
		}
	});
</script>

<div class="workspace">
	<TransitMapCanvas
		bind:selectedAudience
		bind:selectedId
		{routeGeometries}
		data={MOVA_MOCK_DATA}
	/>

	<NetworkInsightPanel bind:selectedAudience bind:selectedId data={MOVA_MOCK_DATA} />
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
