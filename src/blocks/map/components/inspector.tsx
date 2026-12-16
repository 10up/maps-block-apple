/*
 * The experimental components used here shipped in WordPress years ago and are
 * what core's own blocks build their inspector panels from.
 */
/* eslint-disable @wordpress/no-unsafe-wp-apis */
import { InspectorControls } from '@wordpress/block-editor';
import {
	ToggleControl,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
	__experimentalToolsPanel as ToolsPanel,
	__experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import type { MapAttributes } from '../types';

interface InspectorProps {
	attributes: MapAttributes;
	setAttributes: ( attributes: Partial< MapAttributes > ) => void;
	markerCount: number;
}

type ToggleKey =
	| 'showsPointsOfInterest'
	| 'clusterMarkers'
	| 'showsLookAround'
	| 'showsMapTypeControl'
	| 'showsZoomControl'
	| 'showsUserLocationControl'
	| 'isScrollEnabled'
	| 'isZoomEnabled'
	| 'isRotationEnabled';

// Mirrors the defaults in block.json, which is what "Reset" returns to.
const DEFAULTS = {
	mapType: 'standard',
	colorScheme: 'light',
	showsPointsOfInterest: true,
	clusterMarkers: false,
	showsLookAround: false,
	showsMapTypeControl: true,
	showsZoomControl: true,
	showsUserLocationControl: false,
	showsCompass: 'adaptive',
	showsScale: 'adaptive',
	isScrollEnabled: true,
	isZoomEnabled: true,
	isRotationEnabled: true,
} as const satisfies Partial< MapAttributes >;

export function Inspector( {
	attributes,
	setAttributes,
	markerCount,
}: InspectorProps ) {
	const toggle = ( key: ToggleKey, label: string, help?: string ) => (
		<ToolsPanelItem
			label={ label }
			isShownByDefault
			hasValue={ () => attributes[ key ] !== DEFAULTS[ key ] }
			onDeselect={ () => setAttributes( { [ key ]: DEFAULTS[ key ] } ) }
		>
			<ToggleControl
				label={ label }
				help={ help }
				checked={ attributes[ key ] }
				onChange={ ( value ) => setAttributes( { [ key ]: value } ) }
			/>
		</ToolsPanelItem>
	);

	// Compass and scale are stored as MapKit's visibility values. "Adaptive"
	// shows them only when they are useful, which is what "on" means here.
	const visibilityToggle = (
		key: 'showsCompass' | 'showsScale',
		label: string
	) => (
		<ToolsPanelItem
			label={ label }
			isShownByDefault
			hasValue={ () => attributes[ key ] !== DEFAULTS[ key ] }
			onDeselect={ () => setAttributes( { [ key ]: DEFAULTS[ key ] } ) }
		>
			<ToggleControl
				label={ label }
				checked={ attributes[ key ] !== 'hidden' }
				onChange={ ( value ) =>
					setAttributes( { [ key ]: value ? 'adaptive' : 'hidden' } )
				}
			/>
		</ToolsPanelItem>
	);

	return (
		<InspectorControls>
			<ToolsPanel
				label={ __( 'Settings', 'maps-block-apple' ) }
				resetAll={ () =>
					setAttributes( {
						mapType: DEFAULTS.mapType,
						colorScheme: DEFAULTS.colorScheme,
						showsPointsOfInterest: DEFAULTS.showsPointsOfInterest,
						clusterMarkers: DEFAULTS.clusterMarkers,
						showsLookAround: DEFAULTS.showsLookAround,
					} )
				}
			>
				<ToolsPanelItem
					label={ __( 'Map type', 'maps-block-apple' ) }
					isShownByDefault
					hasValue={ () => attributes.mapType !== DEFAULTS.mapType }
					onDeselect={ () =>
						setAttributes( { mapType: DEFAULTS.mapType } )
					}
				>
					<ToggleGroupControl
						label={ __( 'Map type', 'maps-block-apple' ) }
						isBlock
						value={ attributes.mapType }
						onChange={ ( value ) =>
							setAttributes( {
								mapType: value as MapAttributes[ 'mapType' ],
							} )
						}
					>
						<ToggleGroupControlOption
							value="standard"
							label={ __( 'Standard', 'maps-block-apple' ) }
						/>
						<ToggleGroupControlOption
							value="mutedStandard"
							label={ __( 'Muted', 'maps-block-apple' ) }
						/>
						<ToggleGroupControlOption
							value="hybrid"
							label={ __( 'Hybrid', 'maps-block-apple' ) }
						/>
						<ToggleGroupControlOption
							value="satellite"
							label={ __( 'Satellite', 'maps-block-apple' ) }
						/>
					</ToggleGroupControl>
				</ToolsPanelItem>
				<ToolsPanelItem
					label={ __( 'Appearance', 'maps-block-apple' ) }
					isShownByDefault
					hasValue={ () =>
						attributes.colorScheme !== DEFAULTS.colorScheme
					}
					onDeselect={ () =>
						setAttributes( { colorScheme: DEFAULTS.colorScheme } )
					}
				>
					<ToggleGroupControl
						label={ __( 'Appearance', 'maps-block-apple' ) }
						help={
							attributes.colorScheme === 'adaptive'
								? __(
										'Follows each visitor’s light or dark mode.',
										'maps-block-apple'
									)
								: undefined
						}
						isBlock
						value={ attributes.colorScheme }
						onChange={ ( value ) =>
							setAttributes( {
								colorScheme:
									value as MapAttributes[ 'colorScheme' ],
							} )
						}
					>
						<ToggleGroupControlOption
							value="light"
							label={ __( 'Light', 'maps-block-apple' ) }
						/>
						<ToggleGroupControlOption
							value="dark"
							label={ __( 'Dark', 'maps-block-apple' ) }
						/>
						<ToggleGroupControlOption
							value="adaptive"
							label={ __( 'Auto', 'maps-block-apple' ) }
						/>
					</ToggleGroupControl>
				</ToolsPanelItem>
				{ toggle(
					'showsPointsOfInterest',
					__( 'Points of interest', 'maps-block-apple' ),
					__(
						'Shops, restaurants and other places Apple Maps knows about.',
						'maps-block-apple'
					)
				) }
				{ toggle(
					'showsLookAround',
					__( 'Look Around', 'maps-block-apple' ),
					__(
						'Adds a street-level preview where Apple has imagery.',
						'maps-block-apple'
					)
				) }
				{ markerCount > 1 &&
					toggle(
						'clusterMarkers',
						__( 'Group nearby markers', 'maps-block-apple' ),
						__(
							'Markers that would overlap are shown as one until visitors zoom in.',
							'maps-block-apple'
						)
					) }
			</ToolsPanel>
			<ToolsPanel
				label={ __( 'Visitor controls', 'maps-block-apple' ) }
				resetAll={ () =>
					setAttributes( {
						isScrollEnabled: DEFAULTS.isScrollEnabled,
						isZoomEnabled: DEFAULTS.isZoomEnabled,
						isRotationEnabled: DEFAULTS.isRotationEnabled,
						showsZoomControl: DEFAULTS.showsZoomControl,
						showsMapTypeControl: DEFAULTS.showsMapTypeControl,
						showsUserLocationControl:
							DEFAULTS.showsUserLocationControl,
						showsCompass: DEFAULTS.showsCompass,
						showsScale: DEFAULTS.showsScale,
					} )
				}
			>
				{ toggle(
					'isScrollEnabled',
					__( 'Move the map', 'maps-block-apple' )
				) }
				{ toggle( 'isZoomEnabled', __( 'Zoom', 'maps-block-apple' ) ) }
				{ attributes.isZoomEnabled &&
					toggle(
						'showsZoomControl',
						__( 'Zoom buttons', 'maps-block-apple' )
					) }
				{ toggle(
					'isRotationEnabled',
					__( 'Rotate', 'maps-block-apple' )
				) }
				{ attributes.isRotationEnabled &&
					visibilityToggle(
						'showsCompass',
						__( 'Compass', 'maps-block-apple' )
					) }
				{ visibilityToggle(
					'showsScale',
					__( 'Scale', 'maps-block-apple' )
				) }
				{ toggle(
					'showsMapTypeControl',
					__( 'Map type switcher', 'maps-block-apple' )
				) }
				{ toggle(
					'showsUserLocationControl',
					__( 'Show my location button', 'maps-block-apple' )
				) }
			</ToolsPanel>
		</InspectorControls>
	);
}
