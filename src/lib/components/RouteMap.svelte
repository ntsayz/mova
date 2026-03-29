<script lang="ts">
	import NetworkInsightPanel from '$lib/components/NetworkInsightPanel.svelte';
	import TransitMapCanvas from '$lib/components/TransitMapCanvas.svelte';
	import {
		MAPUTO_PLATFORM_MODEL,
		MAPUTO_STOPS
	} from '$lib/data/maputo-network';
	import {
		STATE1_SEGMENTS, STATE1_INCIDENTS, STATE1_CONGESTION_ZONES, STATE1_VEHICLES,
		STATE2_SEGMENTS, STATE2_INCIDENTS, STATE2_CONGESTION_ZONES, STATE2_VEHICLES
	} from '$lib/data/pitch-data';
	import type { SegmentGeometryMap } from '$lib/types';

	interface Props {
		routeGeometries: SegmentGeometryMap;
	}

	let { routeGeometries }: Props = $props();
	let selectedId = $state<string | null>(null);
	let pitchState = $state<1 | 2 | 3>(1);

	// Derived state depending on Pitch State
	let activeSegments = $derived(pitchState === 1 ? STATE1_SEGMENTS : STATE2_SEGMENTS);
	let activeIncidents = $derived(pitchState === 1 ? STATE1_INCIDENTS : STATE2_INCIDENTS);
	let activeZones = $derived(pitchState === 1 ? STATE1_CONGESTION_ZONES : STATE2_CONGESTION_ZONES);
	let activeVehicles = $derived(pitchState === 1 ? STATE1_VEHICLES : STATE2_VEHICLES);
	
	function handleKeydown(e: KeyboardEvent) {
		if (e.key === '1') pitchState = 1;
		if (e.key === '2') pitchState = 2;
		if (e.key === '3') pitchState = 3;
	}
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="workspace" class:pitch-state-3={pitchState === 3}>
	<div class="pitch-controls">
		<button class:active={pitchState === 1} onclick={() => pitchState = 1}>1. Problema</button>
		<button class:active={pitchState === 2} onclick={() => pitchState = 2}>2. Solução</button>
		<button class:active={pitchState === 3} onclick={() => pitchState = 3}>3. Dashboard</button>
	</div>

	<TransitMapCanvas
		bind:selectedId
		{routeGeometries}
		segments={activeSegments}
		stops={MAPUTO_STOPS}
		incidents={activeIncidents}
		congestionZones={activeZones}
		vehicles={activeVehicles}
	/>

	{#if pitchState === 3}
		<NetworkInsightPanel
			bind:selectedId
			platformModel={MAPUTO_PLATFORM_MODEL}
			segments={activeSegments}
			stops={MAPUTO_STOPS}
			incidents={activeIncidents}
		/>
	{/if}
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

	.pitch-controls {
		position: absolute;
		bottom: 30px;
		left: 50%;
		transform: translateX(-50%);
		z-index: 2000;
		display: flex;
		gap: 8px;
		background: rgba(255, 255, 255, 0.9);
		padding: 6px 8px;
		border-radius: 999px;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
		backdrop-filter: blur(10px);
	}

	.pitch-controls button {
		background: transparent;
		border: 1px solid transparent;
		font-family: inherit;
		font-weight: 600;
		font-size: 13px;
		padding: 6px 14px;
		border-radius: 999px;
		cursor: pointer;
		color: #556;
		transition: all 0.2s ease;
	}

	.pitch-controls button:hover {
		background: rgba(0, 0, 0, 0.04);
	}

	.pitch-controls button.active {
		background: #112234;
		color: white;
		box-shadow: 0 4px 10px rgba(17, 34, 52, 0.3);
	}
</style>
