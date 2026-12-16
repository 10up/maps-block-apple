import type {
	MapKit,
	MapConstructorOptions,
	MarkerAnnotation,
	MarkerAnnotationConstructorOptions,
} from 'apple-mapkit';

type Visibility = 'adaptive' | 'hidden' | 'visible';

export type MapSettings = {
	latitude?: number;
	longitude?: number;
	zoom: number;
	rotation: number;
	mapType: 'standard' | 'mutedStandard' | 'hybrid' | 'satellite';
	colorScheme: 'light' | 'dark' | 'adaptive';
	showsPointsOfInterest: boolean;
	clusterMarkers: boolean;
	showsLookAround: boolean;
	showsMapTypeControl: boolean;
	showsZoomControl: boolean;
	showsUserLocationControl: boolean;
	showsCompass: Visibility;
	showsScale: Visibility;
	isScrollEnabled: boolean;
	isZoomEnabled: boolean;
	isRotationEnabled: boolean;
};

export type MarkerData = {
	latitude?: number;
	longitude?: number;
	title?: string;
	subtitle?: string;
	placeId?: string;
	color?: string;
	glyphColor?: string;
	glyphText?: string;
	glyphImage?: string;
};

const CLUSTER = 'maps-block-apple';

/*
 * MapKit has no public zoom level, only regions. The block stores a zoom level
 * because it means the same thing at every map width, so the two are converted
 * with the Web Mercator relation between zoom and degrees per pixel.
 */
const zoomToLongitudeDelta = ( zoom: number, width: number ) =>
	Math.min( 360, ( 360 * width ) / ( 256 * 2 ** zoom ) );

export const longitudeDeltaToZoom = ( delta: number, width: number ) =>
	Math.log2( ( 360 * width ) / ( 256 * delta ) );

export function getRegion(
	mapkit: MapKit,
	{ latitude = 0, longitude = 0, zoom }: MapSettings,
	width: number
) {
	return new mapkit.CoordinateRegion(
		new mapkit.Coordinate( latitude, longitude ),
		new mapkit.CoordinateSpan(
			0.0001,
			zoomToLongitudeDelta( zoom, width || 600 )
		)
	);
}

export function getMapOptions( settings: MapSettings ): MapConstructorOptions {
	return {
		mapType: settings.mapType,
		colorScheme: settings.colorScheme,
		showsPointsOfInterest: settings.showsPointsOfInterest,
		showsMapTypeControl: settings.showsMapTypeControl,
		showsZoomControl: settings.isZoomEnabled && settings.showsZoomControl,
		showsUserLocationControl: settings.showsUserLocationControl,
		showsCompass: settings.isRotationEnabled
			? settings.showsCompass
			: 'hidden',
		showsScale: settings.showsScale,
		isScrollEnabled: settings.isScrollEnabled,
		isZoomEnabled: settings.isZoomEnabled,
		isRotationEnabled: settings.isRotationEnabled,
	};
}

function getMarkerOptions(
	marker: MarkerData,
	settings: Pick< MapSettings, 'clusterMarkers' >
): MarkerAnnotationConstructorOptions {
	return {
		title: marker.title || '',
		subtitle: marker.subtitle || '',
		color: marker.color || '#ff5b40',
		glyphColor: marker.glyphColor || '#fff',
		glyphText: marker.glyphText || '',
		// `undefined` keeps MapKit's own pin glyph.
		glyphImage: marker.glyphImage ? { 1: marker.glyphImage } : undefined,
		clusteringIdentifier: settings.clusterMarkers ? CLUSTER : null,
	};
}

export function createMarker(
	mapkit: MapKit,
	marker: MarkerData,
	settings: Pick< MapSettings, 'clusterMarkers' >,
	options: MarkerAnnotationConstructorOptions = {}
): MarkerAnnotation {
	return new mapkit.MarkerAnnotation(
		new mapkit.Coordinate( marker.latitude ?? 0, marker.longitude ?? 0 ),
		{ ...getMarkerOptions( marker, settings ), ...options }
	);
}

export function updateMarker(
	mapkit: MapKit,
	annotation: MarkerAnnotation,
	marker: MarkerData,
	settings: Pick< MapSettings, 'clusterMarkers' >
) {
	Object.assign( annotation, getMarkerOptions( marker, settings ) );

	const { latitude, longitude } = annotation.coordinate;

	if ( latitude !== marker.latitude || longitude !== marker.longitude ) {
		annotation.coordinate = new mapkit.Coordinate(
			marker.latitude ?? 0,
			marker.longitude ?? 0
		);
	}
}
