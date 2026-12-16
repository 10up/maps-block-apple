import { createContext } from '@wordpress/element';
import type { Map as AppleMap, MapKit } from 'apple-mapkit';

export interface MapContextValue {
	mapkit: MapKit;
	map: AppleMap;
	clusterMarkers: boolean;
}

/**
 * Gives marker blocks the map they belong to. Null until the map exists.
 */
export const MapContext = createContext< MapContextValue | null >( null );

/**
 * Dispatched on the map element while the map moves, so marker blocks can
 * keep their place over their pin.
 */
export const MOVE_EVENT = 'maps-block-apple-move';
