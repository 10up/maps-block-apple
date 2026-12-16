/**
 * Apple Maps block on the front end, as a logged-out visitor sees it.
 */

/**
 * Internal dependencies
 */
import { test, expect, saveToken } from '../../utils/helpers';
import { CONTENT_1_1_6 } from '../../fixtures/saved-content';

test.describe( 'Apple Maps block on the front end', () => {
	test.use( { storageState: { cookies: [], origins: [] } } );

	test.afterEach( async ( { requestUtils } ) => {
		await saveToken( requestUtils );
		await requestUtils.deleteAllPosts();
	} );

	test( 'builds the map for a block saved before 2.0 from its settings and markers', async ( {
		page,
		requestUtils,
	} ) => {
		await saveToken( requestUtils, 'header.claims.signature' );
		const post = await requestUtils.createPost( {
			title: 'Map post',
			content: CONTENT_1_1_6,
			status: 'publish',
		} );

		await page.goto( post.link );

		// The visitor's browser fetched a token from the public route.
		await expect
			.poll( () =>
				page.evaluate( () => window.mapkitStub?.tokens.length ?? 0 )
			)
			.toBeGreaterThan( 0 );

		const maps = await page
			.locator( '.wp-block-tenup-maps-block-apple' )
			.evaluate( ( element ) =>
				( window.mapkitStub?.maps ?? [] )
					.filter( ( map ) => element.contains( map.element ) )
					.map( ( map ) => ( {
						center: [ map.center.latitude, map.center.longitude ],
						mapType: map.mapType,
						annotations: map.annotations.map( ( annotation ) => ( {
							position: [
								annotation.coordinate.latitude,
								annotation.coordinate.longitude,
							],
							title: annotation.title,
							color: annotation.color,
						} ) ),
					} ) )
			);

		expect( maps ).toEqual( [
			{
				center: [ 40.7128, -74.006 ],
				mapType: 'hybrid',
				annotations: [
					{
						position: [ 40.7128, -74.006 ],
						title: 'Office',
						color: 'red',
					},
				],
			},
		] );
	} );

	test( 'draws the route, fits the markers and applies the places filter and accent colour', async ( {
		page,
		requestUtils,
	} ) => {
		await saveToken( requestUtils, 'header.claims.signature' );
		const post = await requestUtils.createPost( {
			title: 'Route post',
			content:
				'<!-- wp:tenup/maps-block-apple {"latitude":48.86,"longitude":2.31,"route":"walking","fitMarkers":true,"selectablePlaces":true,"tintColor":"#d63638","pointOfInterestCategories":["Museum","Unknown"]} -->' +
				'<!-- wp:tenup/maps-block-apple-marker {"latitude":48.8584,"longitude":2.2945,"title":"Eiffel Tower"} /-->' +
				'<!-- wp:tenup/maps-block-apple-marker {"latitude":48.8606,"longitude":2.3376,"title":"Louvre"} /-->' +
				'<!-- wp:tenup/maps-block-apple-marker {"latitude":48.853,"longitude":2.3499,"title":"Notre-Dame"} /-->' +
				'<!-- /wp:tenup/maps-block-apple -->',
			status: 'publish',
		} );

		await page.goto( post.link );

		await expect
			.poll( () =>
				page.evaluate( () =>
					( window.mapkitStub?.maps ?? [] ).map( ( map ) => ( {
						legs: map.overlays.map( ( leg ) => [
							leg.points[ 0 ].latitude,
							leg.points[ 1 ].latitude,
							leg.transportType,
							leg.style.strokeColor,
						] ),
						fitted: map.fitted,
						filter: map.pointOfInterestFilter,
						tintColor: map.tintColor,
						selectable: map.selectableMapFeatures,
					} ) )
				)
			)
			.toEqual( [
				{
					legs: [
						[ 48.8584, 48.8606, 'WALKING', '#d63638' ],
						[ 48.8606, 48.853, 'WALKING', '#d63638' ],
					],
					fitted: 1,
					filter: { including: [ 'Museum' ] },
					tintColor: '#d63638',
					selectable: [ 'PointOfInterest' ],
				},
			] );

		// Two legs of one mile and ten minutes each.
		await expect(
			page.locator( '.wp-block-tenup-maps-block-apple__route' )
		).toHaveText( '20 min · 2 mi' );
	} );
} );
