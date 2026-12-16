import { useRefEffect } from '@wordpress/compose';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import type { Map as AppleMap, MapKit } from 'apple-mapkit';

import {
	applyMapStyle,
	getMapOptions,
	getRegion,
	longitudeDeltaToZoom,
} from '../../../mapkit/runtime';
import { MapContext, MOVE_EVENT } from '../context';
import { getMapElement, roundCoordinate, type MapAttributes } from '../types';

interface MapViewProps {
	mapkit: MapKit;
	attributes: MapAttributes;
	setAttributes: ( attributes: Partial< MapAttributes > ) => void;
	onMap: ( map: AppleMap | null ) => void;
	children: React.ReactNode;
}

type Position = Pick<
	MapAttributes,
	'latitude' | 'longitude' | 'zoom' | 'rotation'
>;

const isSamePosition = ( a: Position, b: Position ) =>
	Math.abs( ( a.latitude ?? 0 ) - ( b.latitude ?? 0 ) ) < 1e-5 &&
	Math.abs( ( a.longitude ?? 0 ) - ( b.longitude ?? 0 ) ) < 1e-5 &&
	Math.abs( a.zoom - b.zoom ) < 0.02 &&
	Math.abs( a.rotation - b.rotation ) < 0.5;

/**
 * The live map in the editor canvas. Moving it is how the editor sets the
 * position visitors start at.
 *
 * @param props               Component props.
 * @param props.mapkit        MapKit.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Updates block attributes.
 * @param props.onMap         Receives the map once it exists.
 * @param props.children      Marker blocks.
 */
export function MapView( {
	mapkit,
	attributes,
	setAttributes,
	onMap,
	children,
}: MapViewProps ) {
	const [ map, setMap ] = useState< AppleMap | null >( null );
	const latest = useRef( { attributes, setAttributes, onMap } );
	latest.current = { attributes, setAttributes, onMap };

	const ref = useRefEffect< HTMLDivElement >(
		( element ) => {
			const view = element.ownerDocument.defaultView as Window;
			const instance = new mapkit.Map( element, {
				...getMapOptions( latest.current.attributes ),
				region: getRegion(
					mapkit,
					latest.current.attributes,
					element.clientWidth
				),
				rotation: latest.current.attributes.rotation,
			} );

			// The map also reports moves it made itself, when it loads or is
			// resized. Only a move the editor made may change the block.
			let hasInteracted = false;
			const onInteract = () => {
				hasInteracted = true;
			};
			const inputs = [ 'pointerdown', 'wheel', 'keydown' ] as const;
			inputs.forEach( ( type ) =>
				element.addEventListener( type, onInteract, true )
			);

			// The editor makes blocks draggable from anywhere inside them,
			// which would move the block when the editor means to pan the
			// map. The drag starts on the block wrapper, so it is cancelled
			// on the way down. The toolbar handle still moves the block.
			let isPointerOnMap = false;
			const onPointerDown = () => {
				isPointerOnMap = true;
			};
			const onPointerUp = () => {
				isPointerOnMap = false;
			};
			const onDragStart = ( event: DragEvent ) => {
				if ( isPointerOnMap ) {
					event.preventDefault();
					event.stopPropagation();
				}
			};
			const doc = element.ownerDocument;
			element.addEventListener( 'pointerdown', onPointerDown, true );
			doc.addEventListener( 'pointerup', onPointerUp, true );
			doc.addEventListener( 'dragstart', onDragStart, true );

			let frame = 0;
			const announceMove = () => {
				// MapKit puts its own node inside ours; markers listen on that one.
				instance.element?.dispatchEvent( new Event( MOVE_EVENT ) );
				frame = view.requestAnimationFrame( announceMove );
			};

			instance.addEventListener( 'region-change-start', () => {
				view.cancelAnimationFrame( frame );
				announceMove();
			} );

			instance.addEventListener( 'region-change-end', () => {
				view.cancelAnimationFrame( frame );
				// MapKit puts its own node inside ours; markers listen on that one.
				instance.element?.dispatchEvent( new Event( MOVE_EVENT ) );

				// No width means the block is hidden, and a zoom cannot be read.
				if ( ! hasInteracted || ! element.clientWidth ) {
					return;
				}

				const position = {
					latitude: roundCoordinate( instance.center.latitude ),
					longitude: roundCoordinate( instance.center.longitude ),
					zoom:
						Math.round(
							longitudeDeltaToZoom(
								instance.region.span.longitudeDelta,
								element.clientWidth
							) * 100
						) / 100,
					rotation: Math.round( instance.rotation ),
				};

				if ( ! isSamePosition( position, latest.current.attributes ) ) {
					latest.current.setAttributes( position );
				}
			} );

			instance.addEventListener( 'map-type-change', () => {
				latest.current.setAttributes( {
					mapType: instance.mapType as MapAttributes[ 'mapType' ],
				} );
			} );

			setMap( instance );
			latest.current.onMap( instance );

			return () => {
				view.cancelAnimationFrame( frame );
				inputs.forEach( ( type ) =>
					element.removeEventListener( type, onInteract, true )
				);
				element.removeEventListener(
					'pointerdown',
					onPointerDown,
					true
				);
				doc.removeEventListener( 'pointerup', onPointerUp, true );
				doc.removeEventListener( 'dragstart', onDragStart, true );
				latest.current.onMap( null );
				setMap( null );
				instance.destroy();
			};
		},
		[ mapkit ]
	);

	const options = getMapOptions( attributes );
	const optionsKey = JSON.stringify( options );

	useEffect( () => {
		if ( map ) {
			Object.assign( map, JSON.parse( optionsKey ) );
		}
	}, [ map, optionsKey ] );

	const { pointOfInterestCategories, tintColor } = attributes;

	useEffect( () => {
		if ( map ) {
			applyMapStyle( mapkit, map, {
				pointOfInterestCategories,
				tintColor,
			} );
		}
	}, [ map, mapkit, pointOfInterestCategories, tintColor ] );

	// Follow position changes that did not come from the map itself: undo,
	// a search result, or another person editing.
	const { latitude, longitude, zoom, rotation } = attributes;

	useEffect( () => {
		if ( ! map ) {
			return;
		}

		const width = getMapElement( map ).clientWidth;

		if ( ! width ) {
			return;
		}

		const current = {
			latitude: map.center.latitude,
			longitude: map.center.longitude,
			zoom: longitudeDeltaToZoom( map.region.span.longitudeDelta, width ),
			rotation: map.rotation,
		};
		const next = { latitude, longitude, zoom, rotation };

		if ( ! isSamePosition( current, next ) ) {
			map.setRegionAnimated(
				getRegion( mapkit, next as MapAttributes, width )
			);
			map.setRotationAnimated( rotation );
		}
	}, [ map, mapkit, latitude, longitude, zoom, rotation ] );

	const context = useMemo(
		() =>
			map
				? { mapkit, map, clusterMarkers: attributes.clusterMarkers }
				: null,
		[ mapkit, map, attributes.clusterMarkers ]
	);

	return (
		<MapContext.Provider value={ context }>
			<div className="wp-block-tenup-maps-block-apple__map" ref={ ref } />
			{ children }
		</MapContext.Provider>
	);
}
