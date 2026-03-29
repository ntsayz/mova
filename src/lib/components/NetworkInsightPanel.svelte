<script lang="ts">
	import {
		getAudienceLabel,
		getConfidenceLabel,
		getIncidentSeverityLabel,
		getIncidentsForSegment,
		getNetworkSignalMix,
		getNetworkSnapshot,
		getPrioritizedSegments,
		getRouteDetailLabel,
		getRouteStateLabel,
		getSegmentSignalLabel,
		getStopStatusLabel,
		getStopsForSegment,
		getUrgencyLabel,
		getRouteUrgency
	} from '$lib/data/maputo-network';
	import type {
		Incident,
		PlatformModel,
		Segment,
		Stop
	} from '$lib/types';

	interface Props {
		platformModel: PlatformModel;
		segments: Segment[];
		stops: Stop[];
		incidents: Incident[];
		selectedId?: string | null;
	}

	let {
		platformModel,
		segments,
		stops,
		incidents,
		selectedId = $bindable<string | null>(null)
	}: Props = $props();

	const selectedSegment = $derived.by(() =>
		selectedId ? segments.find((segment) => segment.id === selectedId) ?? null : null
	);
	const prioritizedSegments = $derived.by(() => getPrioritizedSegments(segments));
	const snapshot = $derived.by(() => getNetworkSnapshot(segments, stops, incidents));
	const signalMix = $derived.by(() => getNetworkSignalMix(segments));
	const signalTotal = $derived.by(() => {
		return signalMix.automated + signalMix.crowdsourced + signalMix.operator;
	});
	const selectedStops = $derived.by(() =>
		selectedSegment ? getStopsForSegment(selectedSegment) : []
	);
	const selectedIncidents = $derived.by(() =>
		selectedSegment ? getIncidentsForSegment(selectedSegment) : []
	);
	const capabilityCards = [
		{
			title: 'Live corridor state',
			description:
				'Combine route geometry, traffic pressure, and active probes into a single operating layer.'
		},
		{
			title: 'Dynamic stop discovery',
			description:
				'Track confirmed, emergent, and interchange stops as boarding behavior shifts over time.'
		},
		{
			title: 'Incident intake',
			description:
				'Blend crowd reports and operator verification to escalate disruptions faster.'
		}
	];

	function getSignalShare(value: number) {
		if (!signalTotal) return '0%';
		return `${Math.round((value / signalTotal) * 100)}%`;
	}
</script>

<div class="overlay-shell">
	<div class="overview-stack">
		<section class="card hero-card">
			<p class="eyebrow">Centralized Mobility Data Aggregator</p>
			<h1>{platformModel.name}</h1>
			<p class="lede">{platformModel.strapline}</p>
			<p class="summary">{platformModel.summary}</p>

			<div class="stat-grid">
				<article>
					<span>{snapshot.corridorCount}</span>
					<p>Tracked corridors</p>
				</article>
				<article>
					<span>{snapshot.mappedStopCount}</span>
					<p>Mapped stop nodes</p>
				</article>
				<article>
					<span>{snapshot.liveVehicleCount}</span>
					<p>Live vehicle probes</p>
				</article>
				<article>
					<span>{snapshot.activeIncidentCount}</span>
					<p>Active incidents</p>
				</article>
			</div>
		</section>

		<section class="card capability-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">Product Surface</p>
					<h2>What this interface needs to communicate</h2>
				</div>
				<span class="badge">Screenshot ready</span>
			</div>

			<div class="capability-grid">
				{#each capabilityCards as capability}
					<article class="capability-tile">
						<strong>{capability.title}</strong>
						<p>{capability.description}</p>
					</article>
				{/each}
			</div>
		</section>

		<section class="card source-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">Signal Model</p>
					<h2>How the platform gets smarter</h2>
				</div>
				<span class="badge">{snapshot.averageConfidence}% avg confidence</span>
			</div>

			<div class="source-list">
				{#each platformModel.sourceChannels as channel}
					<article class="source-row">
						<div class="source-row-top">
							<strong>{channel.label}</strong>
							<span>
								{#if channel.id === 'automated'}
									{getSignalShare(signalMix.automated)}
								{:else if channel.id === 'crowdsourced'}
									{getSignalShare(signalMix.crowdsourced)}
								{:else}
									{getSignalShare(signalMix.operator)}
								{/if}
							</span>
						</div>
						<p>{channel.description}</p>
					</article>
				{/each}
			</div>
		</section>

		<section class="card route-list-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">Corridor Queue</p>
					<h2>Prioritized route state</h2>
				</div>
				<button type="button" class="ghost-button" onclick={() => (selectedId = null)}>
					Reset focus
				</button>
			</div>

			<div class="route-list">
				{#each prioritizedSegments as segment}
					<button
						type="button"
						class:selected={selectedId === segment.id}
						class="route-button"
						onclick={() => (selectedId = selectedId === segment.id ? null : segment.id)}
					>
						<div class="route-button-top">
							<div>
								<p class="route-name">{segment.name}</p>
								<p class="route-zone">{segment.zone}</p>
							</div>
							<span class={`urgency-pill urgency-${getRouteUrgency(segment)}`}>
								{getUrgencyLabel(getRouteUrgency(segment))}
							</span>
						</div>
						<p class="route-state">{getRouteStateLabel(segment)}</p>
						<p class="route-detail">{getRouteDetailLabel(segment)}</p>
						<p class="route-detail">{getSegmentSignalLabel(segment)}</p>
					</button>
				{/each}
			</div>
		</section>
	</div>

	<div class="focus-stack">
		<section class="card strategy-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">Go-To-Market</p>
					<h2>B2G first, B2B expansion second</h2>
				</div>
			</div>

			<div class="priority-grid">
				{#each platformModel.priorities as priority}
					<article class="priority-card">
						<span class="badge">{getAudienceLabel(priority.audience)}</span>
						<h3>{priority.title}</h3>
						<p>{priority.description}</p>
					</article>
				{/each}
			</div>
		</section>

		<section class="card focus-card">
			{#if selectedSegment}
				<div class="section-header">
					<div>
						<p class="eyebrow">Selected Corridor</p>
						<h2>{selectedSegment.name}</h2>
					</div>
					<span class={`urgency-pill urgency-${getRouteUrgency(selectedSegment)}`}>
						{getUrgencyLabel(getRouteUrgency(selectedSegment))}
					</span>
				</div>

				<p class="focus-copy">{selectedSegment.description}</p>

				<div class="metric-row">
					<div>
						<span>Speed</span>
						<strong>{selectedSegment.metrics.speed} km/h</strong>
					</div>
					<div>
						<span>Coverage</span>
						<strong>{selectedSegment.metrics.stopCoverage}% stop coverage</strong>
					</div>
					<div>
						<span>Signals</span>
						<strong>{getSegmentSignalLabel(selectedSegment)}</strong>
					</div>
				</div>

				<p class="focus-detail">{getRouteStateLabel(selectedSegment)}</p>
				<p class="focus-detail">{getConfidenceLabel(selectedSegment)}</p>
				<p class="focus-detail">Audience: {selectedSegment.targetAudiences.map(getAudienceLabel).join(' · ')}</p>

				<div class="focus-section">
					<div class="focus-section-header">
						<h3>Mapped stops</h3>
						<span>{selectedStops.length}</span>
					</div>
					<div class="list-grid">
						{#each selectedStops as stop}
							<article>
								<strong>{stop.name}</strong>
								<p>{getStopStatusLabel(stop.status)} · {stop.confidence}% confidence</p>
								<p>{stop.note}</p>
							</article>
						{/each}
					</div>
				</div>

				<div class="focus-section">
					<div class="focus-section-header">
						<h3>Active incidents</h3>
						<span>{selectedIncidents.length}</span>
					</div>
					<div class="list-grid">
						{#if selectedIncidents.length > 0}
							{#each selectedIncidents as incident}
								<article>
									<strong>{incident.title}</strong>
									<p>{getIncidentSeverityLabel(incident.severity)} · {incident.reportedMinutesAgo} min ago</p>
									<p>{incident.summary}</p>
								</article>
							{/each}
						{:else}
							<article>
								<strong>No active incidents</strong>
								<p>This corridor is currently being inferred mainly from motion and stop signals.</p>
							</article>
						{/if}
					</div>
				</div>

				<div class="focus-section">
					<div class="focus-section-header">
						<h3>Operational value</h3>
					</div>
					<div class="list-grid">
						{#each selectedSegment.planningUseCases as useCase}
							<article>
								<p>{useCase}</p>
							</article>
						{/each}
					</div>
				</div>
			{:else}
				<div class="section-header">
					<div>
						<p class="eyebrow">Network Brief</p>
						<h2>From route visibility to decision support</h2>
					</div>
				</div>

				<p class="focus-copy">
					The first phase should focus on reliable corridor geometry, dynamic stop inference, and incident intake.
					Once that operating layer is credible, the same map can support municipal coordination and commercial planning.
				</p>

				<div class="metric-row">
					<div>
						<span>Dynamic stops</span>
						<strong>{snapshot.dynamicStopCount}</strong>
					</div>
					<div>
						<span>Crowd signals</span>
						<strong>{snapshot.crowdSignalCount}</strong>
					</div>
					<div>
						<span>Confidence</span>
						<strong>{snapshot.averageConfidence}%</strong>
					</div>
				</div>

				<div class="focus-section">
					<div class="focus-section-header">
						<h3>Initial product targets</h3>
					</div>
					<div class="list-grid">
						{#each platformModel.useCases as useCase}
							<article>
								<strong>{useCase.title}</strong>
								<p>{useCase.description}</p>
							</article>
						{/each}
					</div>
				</div>
			{/if}
		</section>
	</div>
</div>

<style>
	.overlay-shell {
		pointer-events: none;
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: minmax(320px, 380px) minmax(320px, 420px);
		justify-content: space-between;
		align-items: start;
		gap: 20px;
		padding: 20px;
		overflow: auto;
	}

	.overview-stack,
	.focus-stack {
		display: grid;
		gap: 16px;
	}

	.card {
		pointer-events: auto;
		border: 1px solid rgba(17, 34, 52, 0.1);
		border-radius: 28px;
		box-shadow: 0 22px 60px rgba(19, 32, 43, 0.16);
		background: rgba(247, 242, 234, 0.88);
		backdrop-filter: blur(16px);
		padding: 20px;
		animation: card-enter 360ms ease both;
	}

	.hero-card {
		background:
			linear-gradient(160deg, rgba(238, 215, 182, 0.64), rgba(247, 242, 234, 0.9) 42%),
			rgba(247, 242, 234, 0.92);
	}

	.eyebrow {
		margin: 0;
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #6b7280;
	}

	h1,
	h2,
	h3,
	p {
		margin: 0;
	}

	h1 {
		margin-top: 10px;
		font-size: clamp(1.8rem, 3vw, 2.5rem);
		line-height: 1.02;
		letter-spacing: -0.04em;
		color: #112234;
	}

	h2 {
		font-size: 1.05rem;
		line-height: 1.1;
		color: #112234;
	}

	h3 {
		font-size: 0.95rem;
		line-height: 1.2;
		color: #112234;
	}

	.lede {
		margin-top: 8px;
		font-size: 1rem;
		line-height: 1.45;
		color: #203244;
	}

	.summary,
	.focus-copy,
	.route-detail,
	.focus-detail,
	.source-row p,
	.priority-card p,
	.list-grid p {
		font-size: 0.92rem;
		line-height: 1.5;
		color: #566474;
	}

	.summary {
		margin-top: 10px;
	}

	.stat-grid {
		margin-top: 18px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
	}

	.stat-grid article,
	.metric-row div {
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.54);
		padding: 14px;
	}

	.stat-grid span,
	.metric-row strong {
		display: block;
		font-size: 1.5rem;
		font-weight: 700;
		letter-spacing: -0.04em;
		color: #112234;
	}

	.stat-grid p,
	.metric-row span {
		margin-top: 4px;
		font-size: 0.82rem;
		color: #6a7683;
	}

	.section-header,
	.focus-section-header,
	.route-button-top,
	.source-row-top {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: 12px;
	}

	.badge,
	.urgency-pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 999px;
		padding: 6px 10px;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.badge {
		background: rgba(17, 34, 52, 0.08);
		color: #203244;
	}

	.urgency-pill {
		color: #fff;
	}

	.urgency-low {
		background: #1d7a72;
	}

	.urgency-moderate {
		background: #d79d2f;
	}

	.urgency-high {
		background: #d76442;
	}

	.urgency-critical {
		background: #9d2a2a;
	}

	.source-list,
	.capability-grid,
	.route-list,
	.priority-grid,
	.list-grid {
		margin-top: 16px;
		display: grid;
		gap: 12px;
	}

	.source-row,
	.capability-tile,
	.priority-card,
	.list-grid article {
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.54);
		padding: 14px;
	}

	.capability-grid {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.capability-tile strong {
		display: block;
		font-size: 0.92rem;
		color: #112234;
	}

	.capability-tile p {
		margin-top: 8px;
	}

	.source-row span {
		font-size: 0.8rem;
		font-weight: 700;
		color: #6a7683;
	}

	.route-list-card {
		max-height: min(42dvh, 560px);
		display: grid;
	}

	.route-list {
		overflow: auto;
		padding-right: 2px;
	}

	.route-button {
		cursor: pointer;
		width: 100%;
		border: 1px solid rgba(17, 34, 52, 0.1);
		border-radius: 22px;
		background: rgba(255, 255, 255, 0.5);
		padding: 14px;
		text-align: left;
		transition:
			transform 180ms ease,
			border-color 180ms ease,
			background 180ms ease,
			box-shadow 180ms ease;
	}

	.route-button:hover,
	.route-button.selected {
		transform: translateY(-1px);
		border-color: rgba(17, 34, 52, 0.18);
		background: rgba(255, 255, 255, 0.82);
		box-shadow: 0 16px 26px rgba(17, 34, 52, 0.1);
	}

	.route-name {
		font-size: 0.95rem;
		font-weight: 700;
		color: #112234;
	}

	.route-zone {
		margin-top: 4px;
		font-size: 0.82rem;
		color: #687482;
	}

	.route-state {
		margin-top: 10px;
		font-size: 0.9rem;
		font-weight: 600;
		color: #203244;
	}

	.focus-card {
		min-height: 360px;
	}

	.metric-row {
		margin-top: 16px;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
	}

	.focus-detail {
		margin-top: 8px;
	}

	.focus-section {
		margin-top: 18px;
	}

	.focus-section-header span {
		font-size: 0.82rem;
		font-weight: 700;
		color: #687482;
	}

	.ghost-button {
		cursor: pointer;
		border: 0;
		border-radius: 999px;
		background: rgba(17, 34, 52, 0.08);
		padding: 8px 12px;
		font-size: 0.82rem;
		font-weight: 600;
		color: #203244;
		transition: background 180ms ease;
	}

	.ghost-button:hover {
		background: rgba(17, 34, 52, 0.14);
	}

	@keyframes card-enter {
		from {
			opacity: 0;
			transform: translateY(12px);
		}

		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@media (max-width: 1100px) {
		.overlay-shell {
			grid-template-columns: 1fr;
			justify-items: stretch;
		}

		.route-list-card {
			max-height: none;
		}
	}

	@media (max-width: 720px) {
		.overlay-shell {
			padding: 14px;
			gap: 14px;
		}

		.card {
			border-radius: 24px;
			padding: 16px;
		}

		.metric-row,
		.stat-grid,
		.capability-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
