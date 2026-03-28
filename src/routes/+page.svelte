<script lang="ts">
	import type { PageData } from './$types';
	import RouteMap from '$lib/components/RouteMap.svelte';

	let { data }: { data: PageData } = $props();
</script>

<RouteMap routeGeometries={data.routeGeometries} />
