/**
 * Apple Maps block in the block editor.
 */

/**
 * Internal dependencies
 */
import { test, expect, saveToken } from '../../utils/helpers';

const TOKEN = 'header.claims.signature';

test.describe( 'Apple Maps block', () => {
	test.afterEach( async ( { requestUtils } ) => {
		await saveToken( requestUtils );
		await requestUtils.deleteAllPosts();
	} );

	test( 'asks an administrator to connect, then lets them pick a place', async ( {
		admin,
		editor,
		requestUtils,
	} ) => {
		await admin.createNewPost();
		await editor.insertBlock( { name: 'tenup/maps-block-apple' } );

		const block = editor.canvas.locator(
			'[data-type="tenup/maps-block-apple"]'
		);
		await expect( block.getByText( 'Connect Apple Maps' ) ).toBeVisible();

		await block.getByLabel( 'MapKit JS token' ).fill( TOKEN );
		await block.getByRole( 'button', { name: 'Connect' } ).click();

		// Connecting moves on to the next setup step: choosing a place.
		const search = block.getByRole( 'combobox', {
			name: 'Search for a place or address',
		} );
		await expect( search ).toBeVisible();

		// The token is stored, and the settings route never hands it back whole.
		const settings = await requestUtils.rest( { path: '/wp/v2/settings' } );
		expect( settings.maps_block_apple_token ).toMatch( /^•+ture$/ );

		await search.fill( 'Apple Park' );
		await block.getByRole( 'option', { name: /Apple Park/ } ).click();

		await expect
			.poll( () => editor.getBlocks() )
			.toMatchObject( [
				{
					name: 'tenup/maps-block-apple',
					attributes: { latitude: 37.334859, longitude: -122.00904 },
					innerBlocks: [
						{
							name: 'tenup/maps-block-apple-marker',
							attributes: {
								latitude: 37.334859,
								longitude: -122.00904,
								title: 'Apple Park',
								placeId: 'I7C250D2CDCB364A',
							},
						},
					],
				},
			] );
	} );

	test( 'shows the map with a pin for every marker block', async ( {
		admin,
		editor,
		requestUtils,
	} ) => {
		await saveToken( requestUtils, TOKEN );
		await admin.createNewPost();
		await editor.insertBlock( {
			name: 'tenup/maps-block-apple',
			attributes: { latitude: 48.8584, longitude: 2.2945 },
			innerBlocks: [
				{
					name: 'tenup/maps-block-apple-marker',
					attributes: {
						latitude: 48.8584,
						longitude: 2.2945,
						title: 'Eiffel Tower',
					},
				},
			],
		} );

		const block = editor.canvas.locator(
			'[data-type="tenup/maps-block-apple"]'
		);

		await expect
			.poll( () =>
				block.evaluate( ( element ) =>
					( window.mapkitStub?.maps ?? [] )
						.filter( ( map ) => element.contains( map.element ) )
						.map( ( map ) => ( {
							center: [ map.center.latitude, map.center.longitude ],
							pins: map.annotations.map( ( pin ) => pin.title ),
						} ) )
				)
			)
			.toEqual( [ { center: [ 48.8584, 2.2945 ], pins: [ 'Eiffel Tower' ] } ] );
	} );

	test( 'says so when Apple rejects the stored token', async ( {
		admin,
		editor,
		requestUtils,
	} ) => {
		await saveToken( requestUtils, 'rejected' );
		await admin.createNewPost();
		await editor.insertBlock( { name: 'tenup/maps-block-apple' } );

		await expect(
			editor.canvas
				.locator( '[data-type="tenup/maps-block-apple"]' )
				.getByText( /did not accept the token \(Unauthorized\)/ )
		).toBeVisible();
	} );
} );
