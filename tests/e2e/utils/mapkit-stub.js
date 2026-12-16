/**
 * Stand-in for Apple's MapKit JS 6, served by the E2E suite in place of
 * https://cdn.apple-mapkit.com/mk/6/mapkit.core.js so tests never reach Apple
 * and need no real MapKit token.
 *
 * It implements only the parts of the MapKit API the plugin calls. `init()`
 * asks the plugin's authorization callback for a token, records it on
 * `window.mapkitStub.tokens`, and dispatches `error` for a token it rejects.
 * Here a token is rejected when it is empty or the string "rejected"; whether
 * Apple accepts a token is outside what this suite can check.
 *
 * Maps created on the page are recorded on `window.mapkitStub.maps`.
 */
( () => {
	const stub = { tokens: [], maps: [] };
	const { callback, libraries = '' } = document.currentScript.dataset;

	class Coordinate {
		constructor( latitude, longitude ) {
			this.latitude = latitude;
			this.longitude = longitude;
		}
	}

	class CoordinateSpan {
		constructor( latitudeDelta, longitudeDelta ) {
			this.latitudeDelta = latitudeDelta;
			this.longitudeDelta = longitudeDelta;
		}
	}

	class CoordinateRegion {
		constructor( center, span ) {
			this.center = center;
			this.span = span;
		}
	}

	class Padding {}

	class Style {
		constructor( options ) {
			Object.assign( this, options );
		}
	}

	class PlaceSelectionAccessory {}

	const PointOfInterestCategory = { Museum: 'Museum', Park: 'Park' };

	const PointOfInterestFilter = {
		including: ( categories ) => ( { including: categories } ),
	};

	// A route is a straight line here; the real one follows the streets.
	class Directions {
		async route( { origin, destination, transportType } ) {
			return {
				routes: [
					{
						// One mile and ten minutes per leg.
						distance: 1609.344,
						expectedTravelTime: 600,
						polyline: {
							points: [ origin, destination ],
							transportType,
						},
					},
				],
			};
		}
	}

	Directions.Transport = {
		Automobile: 'AUTOMOBILE',
		Walking: 'WALKING',
		Cycling: 'CYCLING',
	};

	class MarkerAnnotation extends EventTarget {
		constructor( coordinate, options ) {
			super();
			Object.assign( this, options, { coordinate } );
		}
	}

	class Map extends EventTarget {
		constructor( parent, options ) {
			super();
			// MapKit renders into a node of its own inside the given element.
			const element = document.createElement( 'div' );
			element.style.cssText = 'position:absolute;inset:0';
			parent.append( element );

			Object.assign( this, options, {
				parent,
				element,
				center: options.region.center,
				annotations: [],
				overlays: [],
				fitted: 0,
			} );
			stub.maps.push( this );
		}

		addAnnotation( annotation ) {
			this.annotations.push( annotation );
		}

		removeAnnotation( annotation ) {
			this.annotations = this.annotations.filter(
				( item ) => item !== annotation
			);
		}

		setRegionAnimated( region ) {
			this.region = region;
			this.center = region.center;
		}

		setRotationAnimated( rotation ) {
			this.rotation = rotation;
		}

		addOverlay( overlay ) {
			this.overlays.push( overlay );
			return overlay;
		}

		removeOverlay( overlay ) {
			this.overlays = this.overlays.filter(
				( item ) => item !== overlay
			);
		}

		showItems() {
			this.fitted++;
		}

		convertCoordinateToPointOnPage() {
			return new DOMPoint( 0, 0 );
		}

		destroy() {
			this.element.remove();
			stub.maps = stub.maps.filter( ( map ) => map !== this );
		}
	}

	const PLACE = {
		id: 'I7C250D2CDCB364A',
		name: 'Apple Park',
		formattedAddress: '1 Apple Park Way, Cupertino, CA',
		coordinate: new Coordinate( 37.334859, -122.00904 ),
	};

	class Search {
		async autocomplete() {
			return {
				results: [
					{ displayLines: [ PLACE.name, PLACE.formattedAddress ] },
				],
			};
		}

		async search() {
			return { places: [ PLACE ] };
		}
	}

	const mapkit = new EventTarget();

	Object.assign( mapkit, {
		Coordinate,
		CoordinateRegion,
		CoordinateSpan,
		Directions,
		Map,
		MapFeatureType: { PointOfInterest: 'PointOfInterest' },
		MarkerAnnotation,
		Padding,
		PlaceSelectionAccessory,
		PointOfInterestCategory,
		PointOfInterestFilter,
		Search,
		Style,
		loadedLibraries: libraries.split( ',' ),
		async load( names ) {
			mapkit.loadedLibraries.push( ...[].concat( names ) );
			return mapkit;
		},
		init( { authorizationCallback } ) {
			authorizationCallback( ( token ) => {
				stub.tokens.push( token );

				if ( ! token || token === 'rejected' ) {
					const event = new Event( 'error' );
					event.status = 'Unauthorized';
					mapkit.dispatchEvent( event );
				}
			} );
		},
	} );

	window.mapkit = mapkit;
	window.mapkitStub = stub;
	window[ callback ]();
} )();
