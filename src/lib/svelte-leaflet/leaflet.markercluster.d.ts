/// <reference types="leaflet.markercluster" />

// The plugin bundles Leaflet 2 types. Leaflet 1.9 uses @types/leaflet.markercluster.
declare module 'leaflet.markercluster' {
	export { MarkerClusterGroup, type MarkerClusterGroupOptions } from 'leaflet';
}
