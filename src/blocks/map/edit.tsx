import {
	BlockControls,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { createBlock, type BlockEditProps } from '@wordpress/blocks';
import {
	Button,
	Dropdown,
	Placeholder,
	Spinner,
	ToolbarButton,
	ToolbarGroup,
} from '@wordpress/components';
import { useRefEffect } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { mapMarker, search } from '@wordpress/icons';
import type { Map as AppleMap, Place } from 'apple-mapkit';

import {
	formatRoute,
	longitudeDeltaToZoom,
	showRoute,
	type RouteSummary,
} from '../../mapkit/runtime';
import { Connect } from './components/connect';
import { Inspector } from './components/inspector';
import { MapView } from './components/map-view';
import { PlaceSearch } from './components/place-search';
import { icon, fitIcon } from './icon';
import {
	getMapElement,
	MARKER_BLOCK,
	roundCoordinate,
	type MapAttributes,
} from './types';
import { useMapKit } from './use-mapkit';

// Close enough to read street names, far enough to see the neighbourhood.
const PLACE_ZOOM = 15;

export function BlockEdit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< MapAttributes > ) {
	const [ doc, setDoc ] = useState< Document >();
	const [ map, setMap ] = useState< AppleMap | null >( null );
	const [ routeSummary, setRouteSummary ] = useState< RouteSummary >();
	const ref = useRefEffect< HTMLDivElement >(
		( element ) => setDoc( element.ownerDocument ),
		[]
	);
	const blockProps = useBlockProps( { ref } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wp-block-tenup-maps-block-apple__markers' },
		{ renderAppender: false }
	);

	const { isPreview, markerCount, stops } = useSelect(
		( select ) => {
			const { getSettings, getBlockCount, getBlocks } =
				select( blockEditorStore );

			return {
				// Inserter and pattern previews: a live map there would spend
				// Apple's daily quota on thumbnails.
				isPreview: !! ( getSettings() as { isPreviewMode?: boolean } )
					.isPreviewMode,
				markerCount: getBlockCount( clientId ),
				// A string, so a route is only redrawn when a stop moved.
				stops: JSON.stringify(
					getBlocks( clientId ).map( ( block ) => [
						block.attributes.latitude,
						block.attributes.longitude,
					] )
				),
			};
		},
		[ clientId ]
	);
	const { insertBlock } = useDispatch( blockEditorStore );
	const state = useMapKit( isPreview ? undefined : doc );

	const { latitude, longitude, route, tintColor } = attributes;
	const hasLocation = latitude !== undefined && longitude !== undefined;
	const mapkit = state.status === 'ready' ? state.mapkit : undefined;

	useEffect( () => {
		if ( ! map || ! mapkit || ! route ) {
			return;
		}

		const points = ( JSON.parse( stops ) as ( number | undefined )[][] )
			.filter( ( stop ) => stop.every( Number.isFinite ) )
			.map( ( [ lat, lng ] ) => ( { latitude: lat, longitude: lng } ) );

		const removeRoute = showRoute(
			mapkit,
			map,
			points,
			{ route, tintColor },
			setRouteSummary
		);

		return () => {
			removeRoute();
			setRouteSummary( undefined );
		};
	}, [ map, mapkit, route, tintColor, stops ] );

	if ( isPreview ) {
		return (
			<div { ...blockProps }>
				<div className="wp-block-tenup-maps-block-apple__preview">
					{ icon }
				</div>
			</div>
		);
	}

	if ( state.status === 'loading' ) {
		return (
			<div { ...blockProps }>
				<Placeholder
					icon={ icon }
					label={ __( 'Apple Maps', 'maps-block-apple' ) }
				>
					<Spinner />
				</Placeholder>
			</div>
		);
	}

	if ( ! mapkit ) {
		return (
			<div { ...blockProps }>
				<Connect
					doc={ doc as Document }
					error={
						state.status === 'error' ? state.message : undefined
					}
				/>
			</div>
		);
	}

	const addMarker = ( marker: Record< string, unknown >, select = true ) =>
		insertBlock(
			createBlock( MARKER_BLOCK, marker ),
			undefined,
			clientId,
			select
		);

	const addPlace = ( place: Place ) => {
		if ( ! place.coordinate ) {
			return;
		}

		const position = {
			latitude: roundCoordinate( place.coordinate.latitude ),
			longitude: roundCoordinate( place.coordinate.longitude ),
		};

		// The first place frames the map. Later ones only move it, so the
		// editor keeps the zoom they chose.
		setAttributes(
			hasLocation ? position : { ...position, zoom: PLACE_ZOOM }
		);
		addMarker(
			{
				...position,
				title: place.name,
				subtitle:
					place.formattedAddress !== place.name
						? place.formattedAddress
						: undefined,
				placeId: place.id ?? undefined,
			},
			hasLocation
		);
	};

	if ( ! hasLocation ) {
		return (
			<div { ...blockProps }>
				<Placeholder
					icon={ icon }
					label={ __( 'Apple Maps', 'maps-block-apple' ) }
					instructions={ __(
						'Search for the place this map should show. You can add more places later.',
						'maps-block-apple'
					) }
				>
					<PlaceSearch mapkit={ mapkit } onSelect={ addPlace } />
					<Button
						variant="tertiary"
						__next40pxDefaultSize
						onClick={ () =>
							setAttributes( {
								latitude: 20,
								longitude: 0,
								zoom: 2,
							} )
						}
					>
						{ __( 'Start with the world map', 'maps-block-apple' ) }
					</Button>
				</Placeholder>
				{ /* The editor only accepts marker blocks once their container exists. */ }
				<div { ...innerBlocksProps } />
			</div>
		);
	}

	const showAllMarkers = () => {
		if ( ! map ) {
			return;
		}

		map.showItems( map.annotations, {
			animate: false,
			padding: new mapkit.Padding( 80, 60, 60, 60 ),
			minimumSpan: new mapkit.CoordinateSpan( 0.005, 0.005 ),
		} );
		setAttributes( {
			latitude: roundCoordinate( map.center.latitude ),
			longitude: roundCoordinate( map.center.longitude ),
			zoom:
				Math.round(
					longitudeDeltaToZoom(
						map.region.span.longitudeDelta,
						getMapElement( map ).clientWidth
					) * 100
				) / 100,
		} );
	};

	return (
		<>
			<BlockControls group="other">
				<ToolbarGroup>
					<Dropdown
						popoverProps={ { placement: 'bottom-start' } }
						contentClassName="maps-block-apple-search-popover"
						renderToggle={ ( { isOpen, onToggle } ) => (
							<ToolbarButton
								icon={ search }
								label={ __(
									'Add a place',
									'maps-block-apple'
								) }
								onClick={ onToggle }
								aria-expanded={ isOpen }
							/>
						) }
						renderContent={ ( { onClose } ) => (
							<PlaceSearch
								mapkit={ mapkit }
								region={ map?.region }
								onSelect={ ( place ) => {
									addPlace( place );
									onClose();
								} }
							/>
						) }
					/>
					<ToolbarButton
						icon={ mapMarker }
						label={ __(
							'Add a marker at the center',
							'maps-block-apple'
						) }
						onClick={ () =>
							addMarker( {
								latitude: roundCoordinate(
									map?.center.latitude ?? latitude
								),
								longitude: roundCoordinate(
									map?.center.longitude ?? longitude
								),
							} )
						}
					/>
					{ markerCount > 0 && (
						<ToolbarButton
							icon={ fitIcon }
							label={ __(
								'Fit all markers',
								'maps-block-apple'
							) }
							onClick={ showAllMarkers }
						/>
					) }
				</ToolbarGroup>
			</BlockControls>
			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
				markerCount={ markerCount }
				clientId={ clientId }
				categories={ Object.keys( mapkit.PointOfInterestCategory ) }
				onFitMarkers={ showAllMarkers }
			/>
			<div { ...blockProps }>
				<MapView
					mapkit={ mapkit }
					attributes={ attributes }
					setAttributes={ setAttributes }
					onMap={ setMap }
				>
					<div { ...innerBlocksProps } />
				</MapView>
				{ routeSummary && (
					<p className="wp-block-tenup-maps-block-apple__route">
						{ /* The canvas document carries no region, the admin screen does. */ }
						{ formatRoute(
							routeSummary,
							document.documentElement.lang
						) }
					</p>
				) }
			</div>
		</>
	);
}
