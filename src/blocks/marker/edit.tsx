/*
 * The experimental components used here shipped in WordPress years ago and are
 * what core's own blocks build their inspector panels from.
 */
/* eslint-disable @wordpress/no-unsafe-wp-apis */
import {
	BlockControls,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	store as blockEditorStore,
	useBlockProps,
	__experimentalColorGradientSettingsDropdown as ColorGradientSettingsDropdown,
	__experimentalUseMultipleOriginColorsAndGradients as useMultipleOriginColorsAndGradients,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	BaseControl,
	Button,
	Dropdown,
	ToolbarButton,
	ToolbarGroup,
	TextControl,
	__experimentalHStack as HStack,
	__experimentalNumberControl as NumberControl,
	__experimentalToolsPanel as ToolsPanel,
	__experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { useContext, useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { search } from '@wordpress/icons';
import type { MarkerAnnotation } from 'apple-mapkit';

import {
	createMarker,
	updateMarker,
	type MarkerData,
} from '../../mapkit/runtime';
import { PlaceSearch } from '../map/components/place-search';
import { MapContext, MOVE_EVENT } from '../map/context';
import { getMapElement, roundCoordinate } from '../map/types';

export type MarkerAttributes = MarkerData & { glyphImageId?: number };

export function BlockEdit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
}: BlockEditProps< MarkerAttributes > ) {
	const context = useContext( MapContext );
	const { map, mapkit, clusterMarkers = false } = context ?? {};
	const element = useRef< HTMLDivElement >( null );
	const [ annotation, setAnnotation ] = useState< MarkerAnnotation >();
	const { selectBlock, __unstableMarkNextChangeAsNotPersistent } =
		useDispatch( blockEditorStore );
	const colors = useMultipleOriginColorsAndGradients();

	const { latitude, longitude } = attributes;
	const hasPosition = latitude !== undefined && longitude !== undefined;
	const latest = useRef( { attributes, setAttributes } );
	latest.current = { attributes, setAttributes };

	// A marker added from the inserter or List View starts where the editor is looking.
	useEffect( () => {
		if ( map && ! hasPosition ) {
			__unstableMarkNextChangeAsNotPersistent();
			setAttributes( {
				latitude: roundCoordinate( map.center.latitude ),
				longitude: roundCoordinate( map.center.longitude ),
			} );
		}
	}, [
		map,
		hasPosition,
		setAttributes,
		__unstableMarkNextChangeAsNotPersistent,
	] );

	useEffect( () => {
		if ( ! map || ! mapkit || ! hasPosition ) {
			return;
		}

		const pin = createMarker(
			mapkit,
			latest.current.attributes,
			{ clusterMarkers: false },
			{ draggable: true }
		);

		pin.addEventListener( 'select', () => selectBlock( clientId ) );
		pin.addEventListener( 'drag-start', () => selectBlock( clientId ) );
		pin.addEventListener( 'drag-end', () => {
			latest.current.setAttributes( {
				latitude: roundCoordinate( pin.coordinate.latitude ),
				longitude: roundCoordinate( pin.coordinate.longitude ),
			} );
		} );

		map.addAnnotation( pin );
		setAnnotation( pin );

		return () => {
			map.removeAnnotation( pin );
			setAnnotation( undefined );
		};
	}, [ map, mapkit, hasPosition, clientId, selectBlock ] );

	useEffect( () => {
		if ( annotation && mapkit ) {
			updateMarker( mapkit, annotation, attributes, { clusterMarkers } );
		}
	}, [ annotation, mapkit, attributes, clusterMarkers ] );

	useEffect( () => {
		if ( annotation && annotation.selected !== isSelected ) {
			annotation.selected = isSelected;
		}
	}, [ annotation, isSelected ] );

	// Keep the block's box over its pin while the map moves.
	useEffect( () => {
		const box = element.current;

		if ( ! map || ! mapkit || ! box || ! hasPosition ) {
			return;
		}

		const mapElement = getMapElement( map );
		const place = () => {
			const view = box.ownerDocument.defaultView as Window;
			const origin = mapElement.getBoundingClientRect();
			const point = map.convertCoordinateToPointOnPage(
				new mapkit.Coordinate( latitude, longitude )
			);

			box.style.translate = `${
				point.x - origin.left - view.scrollX
			}px ${ point.y - origin.top - view.scrollY }px`;
		};

		place();
		mapElement.addEventListener( MOVE_EVENT, place );

		return () => mapElement.removeEventListener( MOVE_EVENT, place );
	}, [ map, mapkit, hasPosition, latitude, longitude ] );

	const blockProps = useBlockProps( { ref: element } );

	return (
		<>
			{ map && mapkit && (
				<BlockControls group="other">
					<ToolbarGroup>
						<Dropdown
							popoverProps={ { placement: 'bottom-start' } }
							contentClassName="maps-block-apple-search-popover"
							renderToggle={ ( { isOpen, onToggle } ) => (
								<ToolbarButton
									icon={ search }
									label={ __(
										'Change place',
										'maps-block-apple'
									) }
									onClick={ onToggle }
									aria-expanded={ isOpen }
								/>
							) }
							renderContent={ ( { onClose } ) => (
								<PlaceSearch
									mapkit={ mapkit }
									region={ map.region }
									onSelect={ ( { coordinate, ...place } ) => {
										if ( coordinate ) {
											setAttributes( {
												latitude: roundCoordinate(
													coordinate.latitude
												),
												longitude: roundCoordinate(
													coordinate.longitude
												),
												title: place.name ?? undefined,
												subtitle:
													( place.formattedAddress !==
														place.name &&
														place.formattedAddress ) ||
													undefined,
												placeId: place.id ?? undefined,
											} );
										}

										onClose();
									} }
								/>
							) }
						/>
					</ToolbarGroup>
				</BlockControls>
			) }
			<InspectorControls>
				<ToolsPanel
					label={ __( 'Settings', 'maps-block-apple' ) }
					resetAll={ () =>
						setAttributes( {
							title: undefined,
							subtitle: undefined,
							glyphText: undefined,
							glyphImage: undefined,
							glyphImageId: undefined,
						} )
					}
				>
					<ToolsPanelItem
						label={ __( 'Title', 'maps-block-apple' ) }
						isShownByDefault
						hasValue={ () => !! attributes.title }
						onDeselect={ () =>
							setAttributes( { title: undefined } )
						}
					>
						<TextControl
							label={ __( 'Title', 'maps-block-apple' ) }
							value={ attributes.title ?? '' }
							onChange={ ( title ) => setAttributes( { title } ) }
						/>
					</ToolsPanelItem>
					<ToolsPanelItem
						label={ __( 'Subtitle', 'maps-block-apple' ) }
						isShownByDefault
						hasValue={ () => !! attributes.subtitle }
						onDeselect={ () =>
							setAttributes( { subtitle: undefined } )
						}
					>
						<TextControl
							label={ __( 'Subtitle', 'maps-block-apple' ) }
							value={ attributes.subtitle ?? '' }
							onChange={ ( subtitle ) =>
								setAttributes( { subtitle } )
							}
						/>
					</ToolsPanelItem>
					<ToolsPanelItem
						label={ __( 'Symbol', 'maps-block-apple' ) }
						hasValue={ () => !! attributes.glyphText }
						onDeselect={ () =>
							setAttributes( { glyphText: undefined } )
						}
					>
						<TextControl
							label={ __( 'Symbol', 'maps-block-apple' ) }
							help={ __(
								'One or two characters or an emoji shown inside the pin.',
								'maps-block-apple'
							) }
							maxLength={ 3 }
							value={ attributes.glyphText ?? '' }
							onChange={ ( glyphText ) =>
								setAttributes( { glyphText } )
							}
						/>
					</ToolsPanelItem>
					<ToolsPanelItem
						label={ __( 'Icon', 'maps-block-apple' ) }
						hasValue={ () => !! attributes.glyphImage }
						onDeselect={ () =>
							setAttributes( {
								glyphImage: undefined,
								glyphImageId: undefined,
							} )
						}
					>
						<BaseControl
							id={ `maps-block-apple-icon-${ clientId }` }
							label={ __( 'Icon', 'maps-block-apple' ) }
							help={ __(
								'A small single-colour image shown inside the pin instead of the symbol.',
								'maps-block-apple'
							) }
						>
							<MediaUploadCheck>
								<MediaUpload
									allowedTypes={ [ 'image' ] }
									value={ attributes.glyphImageId }
									onSelect={ ( media: {
										id: number;
										url: string;
									} ) =>
										setAttributes( {
											glyphImage: media.url,
											glyphImageId: media.id,
										} )
									}
									render={ ( { open } ) => (
										<HStack justify="flex-start">
											<Button
												variant="secondary"
												__next40pxDefaultSize
												onClick={ open }
											>
												{ attributes.glyphImage
													? __(
															'Replace',
															'maps-block-apple'
														)
													: __(
															'Choose image',
															'maps-block-apple'
														) }
											</Button>
											{ attributes.glyphImage && (
												<img
													src={
														attributes.glyphImage
													}
													alt=""
													width={ 40 }
													height={ 40 }
													style={ {
														objectFit: 'contain',
													} }
												/>
											) }
										</HStack>
									) }
								/>
							</MediaUploadCheck>
						</BaseControl>
					</ToolsPanelItem>
					<ToolsPanelItem
						label={ __( 'Position', 'maps-block-apple' ) }
						hasValue={ () => false }
					>
						<p className="maps-block-apple-marker-position-help">
							{ __(
								'Press and hold the pin on the map to drag it, or enter its position.',
								'maps-block-apple'
							) }
						</p>
						<HStack alignment="top">
							<NumberControl
								label={ __( 'Latitude', 'maps-block-apple' ) }
								value={ latitude }
								min={ -90 }
								max={ 90 }
								step="any"
								onChange={ ( value?: string ) =>
									Number.isFinite(
										parseFloat( value ?? '' )
									) &&
									setAttributes( {
										latitude: roundCoordinate(
											parseFloat( value as string )
										),
									} )
								}
							/>
							<NumberControl
								label={ __( 'Longitude', 'maps-block-apple' ) }
								value={ longitude }
								min={ -180 }
								max={ 180 }
								step="any"
								onChange={ ( value?: string ) =>
									Number.isFinite(
										parseFloat( value ?? '' )
									) &&
									setAttributes( {
										longitude: roundCoordinate(
											parseFloat( value as string )
										),
									} )
								}
							/>
						</HStack>
					</ToolsPanelItem>
				</ToolsPanel>
			</InspectorControls>
			<InspectorControls group="color">
				<ColorGradientSettingsDropdown
					__experimentalIsRenderedInSidebar
					panelId={ clientId }
					settings={ [
						{
							label: __( 'Pin', 'maps-block-apple' ),
							colorValue: attributes.color,
							onColorChange: ( color?: string ) =>
								setAttributes( { color } ),
							resetAllFilter: () => ( { color: undefined } ),
							isShownByDefault: true,
							clearable: true,
						},
						{
							label: __( 'Symbol', 'maps-block-apple' ),
							colorValue: attributes.glyphColor,
							onColorChange: ( glyphColor?: string ) =>
								setAttributes( { glyphColor } ),
							resetAllFilter: () => ( { glyphColor: undefined } ),
							isShownByDefault: true,
							clearable: true,
						},
					] }
					{ ...colors }
				/>
			</InspectorControls>
			<div { ...blockProps } />
		</>
	);
}
