import { expect, test } from '@playwright/test';

const cluster = {
	clusterUuid: 'test-map',
	name: 'Test map',
	centerLat: 25,
	centerLon: 121,
	scale: 12
};
const nodes = [
	{ id: 1, lat: 25, lon: 121, primaryUrl: 'https://example.org/one' },
	{ id: 2, lat: 25, lon: 121, primaryUrl: 'https://example.org/two' },
	{ id: 3, lat: 25.006, lon: 121.004, primaryUrl: 'https://example.org/three' }
];

test.beforeEach(async ({ page }) => {
	await page.route('https://tile.openstreetmap.org/**', (route) => route.abort());
	await page.route('**/api/source-indexes', (route) => route.fulfill({ json: { data: [] } }));
	await page.route('**/api/clusters/test-map', (route) =>
		route.fulfill({ json: { data: cluster } })
	);
	await page.route('**/api/clusters/test-map/enums-dropdown', (route) =>
		route.fulfill({ json: { data: [] } })
	);
	await page.route('**/api/clusters/test-map/map-nodes?*', (route) => {
		const name = new URL(route.request().url()).searchParams.get('name');
		if (name === 'missing') return route.fulfill({ status: 404, json: { success: false } });
		return route.fulfill({ json: { data: name === 'one' ? [nodes[0]] : nodes } });
	});
});

for (const view of ['map', 'embed']) {
	test(`${view} splits clusters and opens the correct popup for overlapping markers`, async ({
		page
	}) => {
		await page.goto(`/clusters/test-map/${view}`);
		await page.getByRole('button', { name: '3 markers' }).click();
		await expect(page.getByTitle('3', { exact: true })).toBeVisible();
		await page.getByRole('button', { name: '2 markers' }).click();
		await expect(page.getByTitle('2', { exact: true })).toBeVisible();
		await page.getByTitle('1', { exact: true }).click();
		await expect(page.getByRole('link', { name: nodes[0].primaryUrl })).toBeVisible();
		await expect(page.getByText('Click to view node details')).toHaveAttribute(
			'href',
			'/clusters/test-map/nodes/1'
		);
	});

	test(`${view} updates markers after searching and clearing an empty result`, async ({ page }) => {
		await page.goto(`/clusters/test-map/${view}`);
		const group = page.getByRole('button', { name: '3 markers' });
		await expect(group).toBeVisible();
		const search = page.getByPlaceholder('Search by name...');
		await search.fill('one');
		await search.press('Enter');
		await expect(page.getByTitle('1', { exact: true })).toBeVisible();
		await expect(group).toHaveCount(0);
		await search.fill('missing');
		await search.press('Enter');
		await expect(page.getByText(/no results found/i)).toBeVisible();
		await expect(page.locator('.leaflet-marker-icon')).toHaveCount(0);
		await page.getByRole('button', { name: 'Clear Filters' }).click();
		await expect(group).toBeVisible();
	});
}

test('map restores interactive markers when opened with an empty search result', async ({
	page
}) => {
	await page.goto('/clusters/test-map/map?name=missing');
	await expect(page.getByText('No Results Found')).toBeVisible();
	await page.getByRole('button', { name: 'Clear Filters' }).click();
	await expect(page.getByText('Showing 3 nodes with location data')).toBeVisible();
	await page.getByRole('button', { name: '3 markers' }).click();
	await page.getByTitle('3', { exact: true }).click();
	await expect(page.getByRole('link', { name: nodes[2].primaryUrl })).toBeVisible();
});

test('embed hides search without hiding the markers', async ({ page }) => {
	await page.goto('/clusters/test-map/embed?showSearch=false');
	await expect(page.getByRole('button', { name: '3 markers' })).toBeVisible();
	await expect(page.getByPlaceholder('Search by name...')).toHaveCount(0);
});
