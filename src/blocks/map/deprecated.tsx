import { useBlockProps } from '@wordpress/block-editor';
import { createBlock, type Block } from '@wordpress/blocks';

import type { MarkerData } from '../../mapkit/runtime';
import { MARKER_BLOCK, type MapAttributes } from './types';

/*
 * Before 2.0 the block saved its settings as data attributes and kept its
 * markers in an attribute. It is now rendered on the server and markers are
 * inner blocks, so blocks saved by 1.x are converted when they are opened.
 * Until then render.php keeps showing them unchanged.
 */

interface LegacyAttributes extends Omit< MapAttributes, 'markers' > {
	latitude: number;
	longitude: number;
	height: string;
	address?: string;
	markers: Array< MarkerData & { glyphImageId?: number } >;
}

const attributes = {
	address: { type: 'string', default: '' },
	height: { type: 'string', default: '450' },
	latitude: { type: 'number', default: 51.48762585296625 },
	longitude: { type: 'number', default: -0.1326724377053381 },
	rotation: { type: 'number', default: 0 },
	zoom: { type: 'number', default: 15 },
	mapType: { type: 'string', default: 'standard' },
	showsMapTypeControl: { type: 'boolean', default: true },
	isRotationEnabled: { type: 'boolean', default: true },
	showsCompass: { type: 'string', default: 'adaptive' },
	isZoomEnabled: { type: 'boolean', default: true },
	showsZoomControl: { type: 'boolean', default: true },
	isScrollEnabled: { type: 'boolean', default: true },
	showsScale: { type: 'string', default: 'adaptive' },
	markers: { type: 'array', default: [] },
} as const;

const supports = {
	align: [ 'wide', 'full' ],
	spacing: { margin: true },
	html: false,
};

function migrate( {
	markers,
	height,
	address,
	...settings
}: LegacyAttributes ): [ Partial< MapAttributes >, Block[] ] {
	return [
		{
			...settings,
			// Settings 1.x did not have, at the values it behaved like.
			colorScheme: 'light',
			showsPointsOfInterest: true,
			// 450px is also the new default, so only keep a height that was changed.
			...( height !== '450' && {
				style: { dimensions: { minHeight: `${ height }px` } },
			} ),
		},
		markers.map( ( marker ) =>
			createBlock( MARKER_BLOCK, {
				...marker,
				// The colour 1.x gave a marker that had none set.
				color: marker.color || '#008000',
			} )
		),
	];
}

const mapProps = ( settings: LegacyAttributes ) => ( {
	'data-map-type': settings.mapType,
	'data-latitude': settings.latitude,
	'data-longitude': settings.longitude,
	'data-rotation': settings.rotation,
	'data-zoom': settings.zoom,
	'data-shows-map-type-control': settings.showsMapTypeControl,
	'data-is-rotation-enabled': settings.isRotationEnabled,
	'data-shows-compass': settings.showsCompass,
	'data-is-zoom-enabled': settings.isZoomEnabled,
	'data-shows-zoom-control': settings.showsZoomControl,
	'data-is-scroll-enabled': settings.isScrollEnabled,
	'data-shows-scale': settings.showsScale,
} );

const markerProps = ( marker: MarkerData ) => ( {
	className: 'marker-annotation',
	'data-latitude': marker.latitude,
	'data-longitude': marker.longitude,
	'data-title': marker.title,
	'data-subtitle': marker.subtitle,
	'data-color': marker.color,
	'data-glyph-color': marker.glyphColor,
} );

export const deprecated = [
	// 1.1.1 to 1.1.6: marker glyph images, height set through block props.
	{
		attributes,
		supports,
		migrate,
		save( { attributes: settings }: { attributes: LegacyAttributes } ) {
			return (
				<div
					{ ...useBlockProps.save( {
						style: { height: `${ settings.height }px` },
					} ) }
					{ ...mapProps( settings ) }
				>
					{ settings.markers.map( ( marker, index ) => (
						<div
							key={ index }
							{ ...markerProps( marker ) }
							data-glyph-image={ marker.glyphImage }
						/>
					) ) }
				</div>
			);
		},
	},
	// Up to 1.1.0.
	{
		attributes,
		supports,
		migrate,
		save( { attributes: settings }: { attributes: LegacyAttributes } ) {
			return (
				<div
					{ ...useBlockProps.save() }
					{ ...mapProps( settings ) }
					style={ { height: `${ settings.height }px` } }
				>
					{ settings.markers.map( ( marker, index ) => (
						<div key={ index } { ...markerProps( marker ) } />
					) ) }
				</div>
			);
		},
	},
];
