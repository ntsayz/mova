import fs from 'fs';

const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';
const OSRM_QUERY = new URLSearchParams({
	overview: 'full',
	geometries: 'geojson',
	continue_straight: 'true',
	steps: 'false'
});

const segments = [
	{ id: 'av-mocambique', routeWaypoints: [[-25.879, 32.543], [-25.9031, 32.5579], [-25.9311, 32.5743], [-25.946, 32.582]] },
	{ id: 'n4-matola', routeWaypoints: [[-25.921, 32.455], [-25.9196, 32.4795], [-25.9218, 32.5075], [-25.9318, 32.5397]] },
	{ id: 'guerra-popular', routeWaypoints: [[-25.946, 32.582], [-25.9557, 32.5788], [-25.969, 32.572]] },
	{ id: 'vinte-quatro-julho', routeWaypoints: [[-25.969, 32.572], [-25.9677, 32.5751], [-25.964, 32.596]] },
	{ id: 'marginal', routeWaypoints: [[-25.918, 32.642], [-25.9435, 32.6175], [-25.964, 32.596]] },
	{ id: 'mao-tse-tung', routeWaypoints: [[-25.946, 32.582], [-25.9537, 32.5914], [-25.964, 32.596]] },
	{ id: 'julius-nyerere', routeWaypoints: [[-25.964, 32.596], [-25.9504, 32.6127], [-25.9313, 32.6328], [-25.918, 32.642]] }
];

async function main() {
	const output = {};
	
	for (const segment of segments) {
		const coordinates = segment.routeWaypoints.map(([lat, lng]) => `${lng},${lat}`).join(';');
		const url = `${OSRM_BASE_URL}/${coordinates}?${OSRM_QUERY.toString()}`;
		console.log(`Fetching ${segment.id}...`);
		try {
			const res = await fetch(url, { headers: { accept: 'application/json' }});
			if (!res.ok) throw new Error(`OSRM Status ${res.status}`);
			const payload = await res.json();
			const geometry = payload?.routes?.[0]?.geometry?.coordinates;
			if (!Array.isArray(geometry)) throw new Error('Bad geom');
			
			// Map to [lat, lng]
			output[segment.id] = geometry.map(([lng, lat]) => [lat, lng]);
		} catch (err) {
			console.error(`Failed ${segment.id}`, err);
		}
	}
	
	fs.writeFileSync('./src/lib/data/route-geometries.json', JSON.stringify(output, null, 2));
	console.log('Saved to ./src/lib/data/route-geometries.json');
}

main();
