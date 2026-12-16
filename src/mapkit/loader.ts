import type { MapKit } from 'apple-mapkit';

const SCRIPT_URL = 'https://cdn.apple-mapkit.com/mk/6/mapkit.core.js';
const CALLBACK = '__mapsBlockAppleReady';

type MapKitWindow = Window & { mapkit?: MapKit; [ CALLBACK ]?: () => void };

const loading = new WeakMap< Document, Promise< MapKit > >();

/**
 * Loads MapKit JS into a document, once, and makes sure the given libraries are available.
 *
 * MapKit has to run in the window that owns the map element, which in the
 * editor is the canvas iframe. That is why this takes a document instead of
 * using the global one.
 *
 * @param doc       Document the map lives in.
 * @param getToken  Fetches a MapKit JS token. Called again whenever MapKit needs a fresh one.
 * @param libraries MapKit libraries to load.
 */
export async function loadMapKit(
	doc: Document,
	getToken: () => Promise< string >,
	libraries: string[]
): Promise< MapKit > {
	let promise = loading.get( doc );

	if ( ! promise ) {
		promise = new Promise< MapKit >( ( resolve, reject ) => {
			const view = doc.defaultView as MapKitWindow;

			view[ CALLBACK ] = () => {
				const mapkit = view.mapkit as MapKit;

				mapkit.init( {
					authorizationCallback: ( done ) => {
						getToken().then( done, () => done( '' ) );
					},
					language: doc.documentElement.lang || undefined,
				} );
				resolve( mapkit );
			};

			const script = doc.createElement( 'script' );
			script.src = SCRIPT_URL;
			script.async = true;
			script.crossOrigin = 'anonymous';
			script.dataset.callback = CALLBACK;
			script.dataset.libraries = libraries.join( ',' );
			script.onerror = () => {
				loading.delete( doc );
				reject( new Error( 'MapKit JS could not be loaded.' ) );
			};
			doc.head.append( script );
		} );
		loading.set( doc, promise );
	}

	const mapkit = await promise;
	const missing = libraries.filter(
		( library ) => ! mapkit.loadedLibraries?.includes( library )
	);

	if ( missing.length && mapkit.load ) {
		await mapkit.load( missing );
	}

	return mapkit;
}
