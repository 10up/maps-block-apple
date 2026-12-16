import apiFetch from '@wordpress/api-fetch';
import { useEffect, useSyncExternalStore } from '@wordpress/element';
import type { MapKit } from 'apple-mapkit';

import { loadMapKit } from '../../mapkit/loader';

export type MapKitState =
	| { status: 'loading' }
	| { status: 'ready'; mapkit: MapKit }
	// No token is stored yet.
	| { status: 'disconnected' }
	// A token is stored, but MapKit could not start with it.
	| { status: 'error'; message: string };

interface Connection {
	state: MapKitState;
	listeners: Set< () => void >;
	mapkit?: MapKit;
}

const LOADING: MapKitState = { status: 'loading' };
const connections = new WeakMap< Document, Connection >();

const getToken = () =>
	apiFetch< string >( { path: '/maps-block-apple/v1/token' } );

function setState( connection: Connection, state: MapKitState ) {
	connection.state = state;
	connection.listeners.forEach( ( listener ) => listener() );
}

/**
 * Connects a document to MapKit: checks that a token exists, loads MapKit JS
 * and lets it authorize. Call again after the token changed.
 *
 * @param doc Document the maps live in, the editor canvas.
 */
export async function connect( doc: Document ) {
	let connection = connections.get( doc );

	if ( ! connection ) {
		connection = { state: LOADING, listeners: new Set() };
		connections.set( doc, connection );
	}

	const current = connection;
	setState( current, LOADING );

	try {
		await getToken();
	} catch ( error ) {
		const { code, message } = error as { code?: string; message: string };

		setState(
			current,
			code === 'maps_block_apple_not_connected'
				? { status: 'disconnected' }
				: { status: 'error', message }
		);
		return;
	}

	try {
		if ( current.mapkit ) {
			// MapKit is already on the page from an earlier attempt; give it the new token.
			current.mapkit.init( {
				authorizationCallback: ( done ) => {
					getToken().then( done, () => done( '' ) );
				},
			} );
		} else {
			const mapkit = await loadMapKit( doc, getToken, [
				'full-map',
				'services',
			] );

			current.mapkit = mapkit;
			mapkit.addEventListener( 'error', ( event ) => {
				setState( current, {
					status: 'error',
					message: ( event as Event & { status: string } ).status,
				} );
			} );
		}

		setState( current, { status: 'ready', mapkit: current.mapkit } );
	} catch ( error ) {
		setState( current, {
			status: 'error',
			message: ( error as Error ).message,
		} );
	}
}

export function useMapKit( doc: Document | undefined ): MapKitState {
	useEffect( () => {
		if ( doc && ! connections.has( doc ) ) {
			connect( doc );
		}
	}, [ doc ] );

	return useSyncExternalStore(
		( listener ) => {
			const connection = doc && connections.get( doc );
			connection?.listeners.add( listener );
			return () => connection?.listeners.delete( listener );
		},
		() => ( doc && connections.get( doc )?.state ) || LOADING
	);
}
