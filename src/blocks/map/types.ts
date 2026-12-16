import type { Map as AppleMap } from 'apple-mapkit';

import type { MapSettings, MarkerData } from '../../mapkit/runtime';

export type MapAttributes = MapSettings & {
	// Only present on blocks saved before 2.0, see deprecated.tsx.
	markers?: MarkerData[];
	height?: string;
	style?: { dimensions?: { minHeight?: string; aspectRatio?: string } };
};

export const MARKER_BLOCK = 'tenup/maps-block-apple-marker';

// MapKit only types the element as nullable for maps that were destroyed.
export const getMapElement = ( map: AppleMap ) => map.element as HTMLElement;

// Six decimals is about 10cm, plenty for a pin and short enough to read.
export const roundCoordinate = ( value: number ) =>
	Math.round( value * 1e6 ) / 1e6;
