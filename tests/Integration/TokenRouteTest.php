<?php
/**
 * Tests the token the public MapKit token route hands out.
 *
 * @package tenup\Maps_Block_Apple
 */

namespace tenup\Maps_Block_Apple\Tests\Integration;

use tenup\Maps_Block_Apple\Tests\Integration\Traits\Credentials;
use WP_REST_Request;
use WP_REST_Response;
use WP_UnitTestCase;

/**
 * Tests `GET /maps-block-apple/v1/token`.
 *
 * Every visitor's browser asks this route for a token, so it is public.
 */
class TokenRouteTest extends WP_UnitTestCase {

	use Credentials;

	/**
	 * Requests a token as a logged-out visitor.
	 *
	 * @return WP_REST_Response Route response.
	 */
	private function request_token(): WP_REST_Response {
		wp_set_current_user( 0 );

		return rest_do_request( new WP_REST_Request( 'GET', '/maps-block-apple/v1/token' ) );
	}

	/**
	 * A site without a token or private-key credentials is told to connect.
	 */
	public function test_site_without_credentials_is_not_connected(): void {
		$response = $this->request_token();

		$this->assertSame( 401, $response->get_status() );
		$this->assertSame( 'maps_block_apple_not_connected', $response->get_data()['code'] );
	}

	/**
	 * The token saved under Settings › Connectors is handed out as is.
	 */
	public function test_connector_token_is_returned(): void {
		update_option( 'maps_block_apple_token', " header.claims.signature\n" );

		$response = $this->request_token();

		$this->assertSame( 200, $response->get_status() );
		$this->assertSame( 'header.claims.signature', $response->get_data() );
	}

	/**
	 * A connector token wins over private-key credentials saved by 1.x.
	 */
	public function test_connector_token_wins_over_private_key_credentials(): void {
		update_option( 'maps_block_apple', self::valid_credentials() );
		update_option( 'maps_block_apple_token', 'header.claims.signature' );

		$this->assertSame( 'header.claims.signature', $this->request_token()->get_data() );
	}

	/**
	 * A site that only has the private-key credentials saved by 1.x keeps
	 * working: the route signs a token with them.
	 */
	public function test_private_key_credentials_still_sign_a_token(): void {
		update_option( 'maps_block_apple', self::valid_credentials() );

		$response = $this->request_token();

		$this->assertSame( 200, $response->get_status() );

		$segments = explode( '.', $response->get_data() );
		$this->assertCount( 3, $segments );
		$this->assertSame( self::$team_id, self::decode_segment( $segments[1] )['iss'] );
	}

	/**
	 * The token is registered as a connector, so core offers the field under
	 * Settings › Connectors.
	 */
	public function test_apple_maps_is_registered_as_a_connector(): void {
		$connector = wp_get_connector( 'apple_maps' );

		$this->assertIsArray( $connector );
		$this->assertSame( 'api_key', $connector['authentication']['method'] );
		$this->assertSame( 'maps_block_apple_token', $connector['authentication']['setting_name'] );
	}
}
