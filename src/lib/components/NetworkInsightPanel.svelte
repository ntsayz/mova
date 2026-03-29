<script lang="ts">
	import {
		getAudienceKpis,
		getAudienceLabel,
		getBusinessOperations,
		getConfidenceLabel,
		getConsumerScenarios,
		getCorridorDetailLabel,
		getCorridorSignalLabel,
		getCorridorStateLabel,
		getCorridorUrgency,
		getDashboardForAudience,
		getGovernmentWorkflows,
		getHotspotsForAudience,
		getIncidentCategoryLabel,
		getIncidentSeverityLabel,
		getIncidentsForCorridor,
		getNetworkSignalMix,
		getOperationsForCorridor,
		getRecommendationsForAudience,
		getRecommendationsForCorridor,
		getScenariosForCorridor,
		getStopStatusLabel,
		getStopsForCorridor,
		getTransitModeLabel,
		getTransitRoutesForCorridor,
		getUrgencyLabel,
		getVisibleCorridors,
		getWorkflowsForCorridor
	} from '$lib/data/maputo-network';
	import type {
		Audience,
		MobilityCorridor,
		MovaMockData
	} from '$lib/types';

	interface Props {
		data: MovaMockData;
		selectedAudience?: Audience;
		selectedId?: string | null;
	}

	let {
		data,
		selectedAudience = $bindable<Audience>('b2c'),
		selectedId = $bindable<string | null>(null)
	}: Props = $props();

	const dashboard = $derived.by(() => getDashboardForAudience(data, selectedAudience));
	const visibleCorridors = $derived.by(() => getVisibleCorridors(data, selectedAudience));
	const selectedCorridor = $derived.by(() =>
		selectedId ? visibleCorridors.find((corridor) => corridor.id === selectedId) ?? null : null
	);
	const kpis = $derived.by(() => getAudienceKpis(data, selectedAudience));
	const signalMix = $derived.by(() => getNetworkSignalMix(visibleCorridors));
	const signalTotal = $derived.by(() => {
		return signalMix.automated + signalMix.crowdsourced + signalMix.operator;
	});
	const recommendations = $derived.by(() => getRecommendationsForAudience(data, selectedAudience));
	const hotspots = $derived.by(() => getHotspotsForAudience(data, selectedAudience));
	const selectedStops = $derived.by(() =>
		selectedCorridor ? getStopsForCorridor(selectedCorridor) : []
	);
	const selectedIncidents = $derived.by(() =>
		selectedCorridor ? getIncidentsForCorridor(selectedCorridor) : []
	);
	const selectedTransitRoutes = $derived.by(() =>
		selectedCorridor ? getTransitRoutesForCorridor(selectedCorridor) : []
	);
	const selectedRecommendations = $derived.by(() =>
		selectedCorridor ? getRecommendationsForCorridor(selectedCorridor, selectedAudience) : []
	);
	const scopedScenarios = $derived.by(() =>
		selectedCorridor ? getScenariosForCorridor(selectedCorridor, data) : getConsumerScenarios(data)
	);
	const scopedOperations = $derived.by(() =>
		selectedCorridor ? getOperationsForCorridor(selectedCorridor, data) : getBusinessOperations(data)
	);
	const scopedWorkflows = $derived.by(() =>
		selectedCorridor ? getWorkflowsForCorridor(selectedCorridor, data) : getGovernmentWorkflows(data)
	);

	function getSignalShare(value: number) {
		if (!signalTotal) return '0%';
		return `${Math.round((value / signalTotal) * 100)}%`;
	}
</script>

<div class="overlay-shell">
	<div class="overview-stack">
		<section class="card hero-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">Shared Mobility Layer</p>
					<h1>{data.platform.name}</h1>
				</div>
				<span class="badge">{data.platform.city}</span>
			</div>

			<p class="lede">{dashboard.headline}</p>
			<p class="summary">{dashboard.summary}</p>

			<div class="role-switcher" aria-label="Select audience">
				{#each data.platform.dashboards as audienceOption}
					<button
						type="button"
						class:selected-role={selectedAudience === audienceOption.audience}
						class="role-button"
						onclick={() => (selectedAudience = audienceOption.audience)}
					>
						<span>{audienceOption.label}</span>
						<small>{audienceOption.audience.toUpperCase()}</small>
					</button>
				{/each}
			</div>

			<div class="stat-grid">
				{#each kpis as metric}
					<article>
						<span>{metric.value}</span>
						<p>{metric.label}</p>
						<small>{metric.detail}</small>
					</article>
				{/each}
			</div>
		</section>

		<section class="card source-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">Trust And Signals</p>
					<h2>Why this mock feels like one product</h2>
				</div>
				<span class="badge">{data.platform.liveWindowLabel}</span>
			</div>

			<div class="source-list">
				{#each data.platform.sourceChannels as channel}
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

			<div class="trust-list">
				{#each data.platform.trustNotes as note}
					<p>{note}</p>
				{/each}
			</div>
		</section>

		<section class="card recommendation-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">Audience Recommendations</p>
					<h2>{dashboard.label} actions from the shared city state</h2>
				</div>
				<span class="badge">{recommendations.length} active</span>
			</div>

			<div class="recommendation-list">
				{#each recommendations as recommendation}
					<article class="recommendation-row">
						<div class="source-row-top">
							<strong>{recommendation.title}</strong>
							<span class={`urgency-pill urgency-${recommendation.priority}`}>
								{getUrgencyLabel(recommendation.priority)}
							</span>
						</div>
						<p>{recommendation.summary}</p>
						<p class="recommendation-meta">
							{recommendation.trigger} · {recommendation.actionLabel}
						</p>
					</article>
				{/each}
			</div>
		</section>

		<section class="card route-list-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">Corridor Queue</p>
					<h2>Shared network, scoped emphasis</h2>
				</div>
				<button type="button" class="ghost-button" onclick={() => (selectedId = null)}>
					Reset focus
				</button>
			</div>

			<div class="route-list">
				{#each visibleCorridors as corridor}
					<button
						type="button"
						class:selected={selectedId === corridor.id}
						class="route-button"
						onclick={() => (selectedId = selectedId === corridor.id ? null : corridor.id)}
					>
						<div class="route-button-top">
							<div>
								<p class="route-name">{corridor.name}</p>
								<p class="route-zone">{corridor.zone}</p>
							</div>
							<span class={`urgency-pill urgency-${getCorridorUrgency(corridor, data)}`}>
								{getUrgencyLabel(getCorridorUrgency(corridor, data))}
							</span>
						</div>
						<p class="route-state">{getCorridorStateLabel(corridor, data)}</p>
						<p class="route-detail">{getCorridorDetailLabel(corridor)}</p>
						<p class="route-detail">{getCorridorSignalLabel(corridor)}</p>
					</button>
				{/each}
			</div>
		</section>
	</div>

	<div class="focus-stack">
		<section class="card strategy-card">
			<div class="section-header">
				<div>
					<p class="eyebrow">{dashboard.label} Scope</p>
					<h2>{selectedCorridor ? 'Scope impact on the selected corridor' : 'Scope-ready product surfaces'}</h2>
				</div>
				<span class="badge">{dashboard.label}</span>
			</div>

			{#if selectedAudience === 'b2c'}
				<div class="scope-grid">
					{#each scopedScenarios as scenario}
						<article class="scope-card">
							<strong>{scenario.title}</strong>
							<p>{scenario.persona} · {scenario.origin} -> {scenario.destination}</p>
							<p>{scenario.recommendedDeparture}</p>
							<p>{scenario.options[0]?.recommendationLabel}: {scenario.options[0]?.summary}</p>
						</article>
					{/each}
				</div>
			{:else if selectedAudience === 'b2b'}
				<div class="scope-grid">
					{#each scopedOperations as operation}
						<article class="scope-card">
							<strong>{operation.name}</strong>
							<p>{operation.sector} · {operation.vehicleCount} vehicles</p>
							<p>{operation.activeMissions} active missions · ETA risk {operation.etaRisk}%</p>
							<p>{operation.status}</p>
						</article>
					{/each}
				</div>
			{:else}
				<div class="scope-grid">
					{#each scopedWorkflows as workflow}
						<article class="scope-card">
							<strong>{workflow.title}</strong>
							<p>{workflow.owner} · {workflow.responseWindow}</p>
							<p>{workflow.objective}</p>
							<p>{workflow.nextAction}</p>
						</article>
					{/each}
				</div>
			{/if}
		</section>

		<section class="card focus-card">
			{#if selectedCorridor}
				<div class="section-header">
					<div>
						<p class="eyebrow">Selected Corridor</p>
						<h2>{selectedCorridor.name}</h2>
					</div>
					<span class={`urgency-pill urgency-${getCorridorUrgency(selectedCorridor, data)}`}>
						{getUrgencyLabel(getCorridorUrgency(selectedCorridor, data))}
					</span>
				</div>

				<p class="focus-copy">{selectedCorridor.description}</p>
				<p class="focus-detail">{selectedCorridor.audienceNotes[selectedAudience]}</p>

				<div class="metric-row">
					<div>
						<span>Speed</span>
						<strong>{selectedCorridor.metrics.speed} km/h</strong>
					</div>
					<div>
						<span>Typical trip</span>
						<strong>{selectedCorridor.metrics.travelTimeMinutes} min</strong>
					</div>
					<div>
						<span>Reliability</span>
						<strong>{selectedCorridor.metrics.reliability}%</strong>
					</div>
				</div>

				<p class="focus-detail">{getCorridorStateLabel(selectedCorridor, data)}</p>
				<p class="focus-detail">{getConfidenceLabel(selectedCorridor)}</p>
				<p class="focus-detail">Peak windows: {selectedCorridor.peakWindows.join(' · ')}</p>

				<div class="focus-section">
					<div class="focus-section-header">
						<h3>Transit visibility</h3>
						<span>{selectedTransitRoutes.length}</span>
					</div>
					<div class="list-grid">
						{#each selectedTransitRoutes as route}
							<article>
								<strong>{route.code} · {route.name}</strong>
								<p>{getTransitModeLabel(route.mode)} · {route.operator}</p>
								<p>{route.serviceWindow} · {route.headwayMinutes[0]}-{route.headwayMinutes[1]} min headway</p>
								<p>{route.fareLabel}</p>
							</article>
						{/each}
					</div>
				</div>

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
									<p>{getIncidentSeverityLabel(incident.severity)} · {getIncidentCategoryLabel(incident.category)}</p>
									<p>{incident.audienceImpact[selectedAudience] ?? incident.summary}</p>
								</article>
							{/each}
						{:else}
							<article>
								<strong>No active incidents</strong>
								<p>This corridor is currently being inferred mainly from motion, stop, and route reliability signals.</p>
							</article>
						{/if}
					</div>
				</div>

				<div class="focus-section">
					<div class="focus-section-header">
						<h3>{dashboard.label} actions</h3>
						<span>{selectedRecommendations.length || selectedCorridor.planningUseCases.length}</span>
					</div>
					<div class="list-grid">
						{#if selectedRecommendations.length > 0}
							{#each selectedRecommendations as recommendation}
								<article>
									<strong>{recommendation.title}</strong>
									<p>{recommendation.summary}</p>
									<p>{recommendation.actionLabel}</p>
								</article>
							{/each}
						{:else}
							{#each selectedCorridor.planningUseCases as useCase}
								<article>
									<p>{useCase}</p>
								</article>
							{/each}
						{/if}
					</div>
				</div>
			{:else}
				<div class="section-header">
					<div>
						<p class="eyebrow">Shared City Brief</p>
						<h2>One network, different operational questions</h2>
					</div>
				</div>

				<p class="focus-copy">{data.platform.summary}</p>
				<p class="focus-detail">{dashboard.summary}</p>

				<div class="metric-row">
					<div>
						<span>Corridors</span>
						<strong>{visibleCorridors.length}</strong>
					</div>
					<div>
						<span>Hotspots</span>
						<strong>{hotspots.length}</strong>
					</div>
					<div>
						<span>Top focus</span>
						<strong>{hotspots[0]?.name ?? 'Network stable'}</strong>
					</div>
				</div>

				<div class="focus-section">
					<div class="focus-section-header">
						<h3>Priority clusters</h3>
						<span>{hotspots.length}</span>
					</div>
					<div class="list-grid">
						{#each hotspots as hotspot}
							<article>
								<strong>{hotspot.name}</strong>
								<p>{hotspot.primaryIssue} · {hotspot.pressureScore}/100</p>
								<p>{hotspot.cityImpact}</p>
							</article>
						{/each}
					</div>
				</div>

				{#if selectedAudience === 'b2g'}
					<div class="focus-section">
						<div class="focus-section-header">
							<h3>Infrastructure priorities</h3>
							<span>{data.government.infrastructurePriorities.length}</span>
						</div>
						<div class="list-grid">
							{#each data.government.infrastructurePriorities as priority}
								<article>
									<p>{priority}</p>
								</article>
							{/each}
						</div>
					</div>
				{/if}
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
		grid-template-columns: minmax(320px, 390px) minmax(340px, 440px);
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
		background: rgba(247, 242, 234, 0.9);
		backdrop-filter: blur(16px);
		padding: 20px;
		animation: card-enter 360ms ease both;
	}

	.hero-card {
		background:
			linear-gradient(160deg, rgba(238, 215, 182, 0.66), rgba(247, 242, 234, 0.92) 42%),
			rgba(247, 242, 234, 0.94);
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
	p,
	small {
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
		margin-top: 10px;
		font-size: 1rem;
		line-height: 1.45;
		color: #203244;
	}

	.summary,
	.focus-copy,
	.route-detail,
	.focus-detail,
	.source-row p,
	.scope-card p,
	.list-grid p,
	.recommendation-row p {
		font-size: 0.92rem;
		line-height: 1.5;
		color: #566474;
	}

	.summary {
		margin-top: 8px;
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

	.role-switcher {
		margin-top: 18px;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
	}

	.role-button,
	.route-button,
	.ghost-button {
		font: inherit;
		border: 0;
		cursor: pointer;
	}

	.role-button {
		display: grid;
		gap: 4px;
		border-radius: 18px;
		background: rgba(255, 255, 255, 0.56);
		padding: 12px;
		text-align: left;
		color: #1f3042;
		transition:
			transform 180ms ease,
			background 180ms ease,
			box-shadow 180ms ease;
	}

	.role-button small {
		font-size: 0.76rem;
		color: #687687;
	}

	.role-button.selected-role {
		background: #17324c;
		box-shadow: 0 14px 30px rgba(17, 34, 52, 0.18);
		color: #f7f2ea;
		transform: translateY(-1px);
	}

	.role-button.selected-role small {
		color: rgba(247, 242, 234, 0.8);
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
		background: rgba(255, 255, 255, 0.58);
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

	.stat-grid small {
		display: block;
		margin-top: 6px;
		font-size: 0.76rem;
		line-height: 1.45;
		color: #7a8794;
	}

	.source-list,
	.recommendation-list,
	.route-list,
	.scope-grid,
	.list-grid,
	.trust-list {
		display: grid;
		gap: 12px;
	}

	.source-row,
	.recommendation-row,
	.scope-card,
	.list-grid article {
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.54);
		padding: 14px;
	}

	.source-row-top span,
	.recommendation-meta {
		font-size: 0.76rem;
		color: #7a8794;
	}

	.trust-list {
		margin-top: 14px;
	}

	.trust-list p {
		border-top: 1px solid rgba(17, 34, 52, 0.08);
		padding-top: 12px;
		font-size: 0.84rem;
		line-height: 1.5;
		color: #66727e;
	}

	.ghost-button {
		border-radius: 999px;
		background: rgba(17, 34, 52, 0.08);
		padding: 10px 12px;
		font-size: 0.82rem;
		color: #203244;
	}

	.route-button {
		border-radius: 22px;
		background: rgba(255, 255, 255, 0.54);
		padding: 16px;
		text-align: left;
		transition:
			transform 180ms ease,
			background 180ms ease,
			box-shadow 180ms ease;
	}

	.route-button:hover,
	.route-button.selected {
		background: rgba(255, 255, 255, 0.86);
		box-shadow: 0 16px 34px rgba(17, 34, 52, 0.12);
		transform: translateY(-1px);
	}

	.route-name {
		font-size: 0.98rem;
		font-weight: 700;
		color: #112234;
	}

	.route-zone,
	.route-state {
		font-size: 0.84rem;
		color: #66727e;
	}

	.metric-row {
		margin-top: 16px;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
	}

	.focus-copy {
		margin-top: 12px;
	}

	.focus-detail {
		margin-top: 8px;
	}

	.focus-section {
		margin-top: 18px;
		display: grid;
		gap: 12px;
	}

	.scope-grid,
	.list-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	@media (max-width: 1100px) {
		.overlay-shell {
			grid-template-columns: 1fr;
			justify-content: stretch;
		}
	}

	@media (max-width: 720px) {
		.overlay-shell {
			padding: 14px;
			gap: 14px;
		}

		.role-switcher,
		.stat-grid,
		.metric-row,
		.scope-grid,
		.list-grid {
			grid-template-columns: 1fr;
		}

		.ghost-button {
			display: none;
		}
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
</style>
