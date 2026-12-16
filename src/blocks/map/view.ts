import {
	store,
	getContext,
	getElement,
	getConfig,
} from '@wordpress/interactivity';
import type { Map as AppleMap, MapKit, MarkerAnnotation } from 'apple-mapkit';

import { loadMapKit } from '../../mapkit/loader';
import {
	applyMapStyle,
	createMarker,
	formatRoute,
	getMapOptions,
	getRegion,
	showRoute,
	type MapSettings,
	type MarkerData,
} from '../../mapkit/runtime';

const NAMESPACE = 'tenup/maps-block-apple';

function getToken(): Promise< string > {
	const { tokenUrl } = getConfig( NAMESPACE ) as { tokenUrl: string };

	return fetch( tokenUrl ).then( ( response ) =>
		response.ok ? response.json() : Promise.reject()
	);
}

/**
 * Swaps a marker for one that carries Apple's place card (photos, hours,
 * phone, directions) the first time a visitor selects it.
 *
 * The place is looked up on selection rather than on load, so viewing a map
 * does not cost a service call per marker.
 *
 * @param mapkit     MapKit.
 * @param map        Map the marker is on.
 * @param annotation Marker tied to a place.
 * @param marker     Marker data.
 * @param settings   Map settings.
 */
function showPlaceCardOnSelect(
	mapkit: MapKit,
	map: AppleMap,
	annotation: MarkerAnnotation,
	marker: MarkerData,
	settings: MapSettings
) {
	annotation.addEventListener(
		'select',
		async () => {
			try {
				await mapkit.load?.( 'services' );

				const place = await new mapkit.PlaceLookup().getPlace(
					marker.placeId as string
				);

				map.removeAnnotation( annotation );
				map.addAnnotation(
					createMarker( mapkit, marker, settings, {
						place,
						selectionAccessory:
							new mapkit.PlaceSelectionAccessory(),
						selected: true,
					} )
				);
			} catch {
				// Without the place the marker keeps showing its title.
			}
		},
		{ once: true }
	);
}

async function createMap( block: HTMLElement, settings: MapSettings ) {
	const element = block.querySelector< HTMLElement >(
		'.wp-block-tenup-maps-block-apple__map'
	);

	if ( ! element ) {
		return null;
	}

	const libraries = [ 'map', 'annotations' ];

	if ( settings.showsUserLocationControl ) {
		libraries.push( 'user-location' );
	}

	if ( settings.route ) {
		libraries.push( 'services', 'overlays' );
	}

	if ( settings.selectablePlaces ) {
		libraries.push( 'services' );
	}

	const mapkit = await loadMapKit( block.ownerDocument, getToken, libraries );
	const map = new mapkit.Map( element, {
		...getMapOptions( settings ),
		region: getRegion( mapkit, settings, element.clientWidth ),
		rotation: settings.rotation,
	} );

	applyMapStyle( mapkit, map, settings );

	// Lets visitors select the places Apple shows on the map and read about them.
	if ( settings.selectablePlaces && settings.showsPointsOfInterest ) {
		map.selectableMapFeatures = [ mapkit.MapFeatureType.PointOfInterest ];
		map.selectableMapFeatureSelectionAccessory =
			new mapkit.PlaceSelectionAccessory();
	}

	const markers: MarkerData[] = [];

	block
		.querySelectorAll< HTMLElement >( '[data-marker]' )
		.forEach( ( item ) => {
			const marker: MarkerData = JSON.parse(
				item.dataset.marker ?? '{}'
			);
			markers.push( marker );
			const annotation = createMarker( mapkit, marker, settings );

			if ( marker.placeId ) {
				showPlaceCardOnSelect(
					mapkit,
					map,
					annotation,
					marker,
					settings
				);
			}

			map.addAnnotation( annotation );
		} );

	// The saved position suits the width the map was edited at. Fitting
	// keeps every marker in view on narrower and wider screens too.
	if ( settings.fitMarkers && markers.length > 1 ) {
		map.showItems( map.annotations, {
			animate: false,
			padding: new mapkit.Padding( 80, 60, 60, 60 ),
		} );
	}

	if ( settings.route && markers.length > 1 ) {
		showRoute( mapkit, map, markers, settings, ( summary ) => {
			const doc = block.ownerDocument;
			const label = doc.createElement( 'p' );
			label.className = 'wp-block-tenup-maps-block-apple__route';
			label.textContent = formatRoute(
				summary,
				doc.documentElement.lang
			);
			block.append( label );
		} );
	}

	if ( settings.showsLookAround ) {
		showLookAround( mapkit, block, settings );
	}

	block.classList.add( 'is-ready' );

	return map;
}

/**
 * Adds a Look Around preview of the map's location. Clicking it opens the
 * full-screen view. Removed again where Apple has no imagery.
 *
 * @param mapkit   MapKit.
 * @param block    Block element.
 * @param settings Map settings.
 */
async function showLookAround(
	mapkit: MapKit,
	block: HTMLElement,
	settings: MapSettings
) {
	const element = block.ownerDocument.createElement( 'div' );
	element.className = 'wp-block-tenup-maps-block-apple__look-around';

	try {
		await mapkit.load?.( 'look-around' );
		block.append( element );

		const marker = block.querySelector< HTMLElement >( '[data-marker]' );
		const { latitude = settings.latitude, longitude = settings.longitude } =
			JSON.parse( marker?.dataset.marker ?? '{}' ) as MarkerData;

		const preview = new mapkit.LookAroundPreview(
			element,
			new mapkit.Coordinate( latitude ?? 0, longitude ?? 0 )
		);
		preview.addEventListener( 'error', () => element.remove() );
	} catch {
		element.remove();
	}
}

store( NAMESPACE, {
	callbacks: {
		init() {
			const { ref } = getElement();
			const settings = { ...getContext< MapSettings >() };

			if ( ! ref ) {
				return;
			}

			let map: AppleMap | null = null;
			let isRemoved = false;

			// MapKit is a large download and every map counts against Apple's
			// daily quota, so wait until the map is about to scroll into view.
			const observer = new IntersectionObserver(
				async ( entries ) => {
					if ( ! entries.some( ( entry ) => entry.isIntersecting ) ) {
						return;
					}

					observer.disconnect();

					try {
						map = await createMap( ref, settings );
					} catch {
						// The list of places stays in place of the map.
					}

					if ( isRemoved ) {
						map?.destroy();
					}
				},
				{ rootMargin: '400px' }
			);
			observer.observe( ref );

			return () => {
				isRemoved = true;
				observer.disconnect();
				map?.destroy();
			};
		},
	},
} );
