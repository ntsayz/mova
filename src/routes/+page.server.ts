import type { PageServerLoad } from './$types';
import { getMaputoSegmentGeometries } from '$lib/server/osm-routes';

export const load: PageServerLoad = async ({ fetch }) => {
	const routeGeometries = await getMaputoSegmentGeometries(fetch);

	return { routeGeometries };
};
