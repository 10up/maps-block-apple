<?php
/**
 * MapKit token: where it comes from and the REST route browsers fetch it from.
 *
 * @package tenup\Maps_Block_Apple
 */

namespace tenup\Maps_Block_Apple;

use WP_Error;
use WP_REST_Response;
use function tenup\Maps_Block_Apple\Settings\get_setting;

define( 'MAPS_BLOCK_APPLE_VERSION_REST_NAMESPACE', 'MapsBlockApple/v1' );
define( 'MAPS_BLOCK_APPLE_REST_NAMESPACE', 'maps-block-apple/v1' );
define( 'MAPS_BLOCK_APPLE_TOKEN_SETTING', 'maps_block_apple_token' );

add_action( 'wp_connectors_init', __NAMESPACE__ . '\register_connector' );
/**
 * Lists Apple Maps under Settings > Connectors, where the MapKit JS token is stored.
 *
 * Core registers the setting, renders the field and masks the value in REST responses.
 *
 * @param \WP_Connector_Registry $registry Connector registry.
 */
function register_connector( $registry ) {
	$registry->register(
		'apple_maps',
		array(
			'name'           => __( 'Apple Maps', 'maps-block-apple' ),
			'description'    => __( 'Show Apple Maps in the Apple Maps block. Paste a MapKit JS token created in your Apple Developer account.', 'maps-block-apple' ),
			'logo_url'       => MAPS_BLOCK_APPLE_URL . 'assets/images/apple-maps-connector.svg',
			'type'           => 'maps',
			'authentication' => array(
				'method'          => 'api_key',
				'credentials_url' => 'https://developer.apple.com/account/resources/services/maps-tokens',
				'setting_name'    => MAPS_BLOCK_APPLE_TOKEN_SETTING,
				'constant_name'   => 'MAPS_BLOCK_APPLE_TOKEN',
				'env_var_name'    => 'MAPS_BLOCK_APPLE_TOKEN',
			),
		)
	);
}

/**
 * Returns the MapKit JS token created in the Apple Developer account, if one is set.
 *
 * Checked in the same order as core's connectors: environment variable, constant, option.
 *
 * @return string
 */
function get_static_token() {
	$token = getenv( 'MAPS_BLOCK_APPLE_TOKEN' );

	if ( ! $token && defined( 'MAPS_BLOCK_APPLE_TOKEN' ) ) {
		$token = constant( 'MAPS_BLOCK_APPLE_TOKEN' );
	}

	if ( ! $token ) {
		$token = get_option( MAPS_BLOCK_APPLE_TOKEN_SETTING, '' );
	}

	return is_string( $token ) ? trim( $token ) : '';
}

/**
 * Whether a private key, key ID and team ID are stored (the pre-2.0 way to authorize).
 *
 * @return bool
 */
function has_legacy_credentials() {
	return '' !== get_setting( 'private_key' ) && '' !== get_setting( 'key_id' ) && '' !== get_setting( 'team_id' );
}

/**
 * Returns the token MapKit JS authorizes with.
 *
 * A token from the Apple Developer account wins. Sites that stored a private
 * key before 2.0 keep signing short-lived tokens with it.
 *
 * @return WP_REST_Response|WP_Error
 */
function get_token() {
	$token = get_static_token();

	if ( '' !== $token ) {
		return new WP_REST_Response( $token, 200 );
	}

	if ( ! has_legacy_credentials() ) {
		return new WP_Error(
			'maps_block_apple_not_connected',
			__( 'Apple Maps is not connected yet.', 'maps-block-apple' ),
			array( 'status' => 401 )
		);
	}

	return get_jwt();
}


add_action( 'rest_api_init', __NAMESPACE__ . '\add_endpoints' );
/**
 * Add custom rest endpoints
 */
function add_endpoints() {

	register_rest_route(
		MAPS_BLOCK_APPLE_REST_NAMESPACE,
		'/token',
		array(
			'methods'             => 'GET',
			'callback'            => __NAMESPACE__ . '\get_token',
			'permission_callback' => '__return_true',
		)
	);

	// Pre-2.0 route, kept for cached pages that still run the old script.
	register_rest_route(
		MAPS_BLOCK_APPLE_VERSION_REST_NAMESPACE,
		'/GetJWT',
		array(
			'methods'             => 'GET',
			'callback'            => __NAMESPACE__ . '\get_jwt',
			'permission_callback' => '__return_true',
		)
	);
}



/**
 * Encode String.
 *
 * @param [string] $unencoded_string String to be encoded.
 * @return [string]
 */
function encode( $unencoded_string ) {
	// phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- required for JWT.
	$response = strtr( base64_encode( $unencoded_string ), '+/', '-_' );
	return rtrim( $response, '=' );
}

/**
 * MapKit get JWT.
 *
 * @return [WP_REST_Response]
 */
function get_jwt() {
	$private_key = get_setting( 'private_key' );
	$key_id      = get_setting( 'key_id' );
	$team_id     = get_setting( 'team_id' );

	if ( ! isset( $private_key ) || '' === $private_key ) {
		return new WP_Error( 'NoKey', 'Missing Private Key', array( 'status' => 401 ) );
	}
	if ( ! isset( $key_id ) || '' === $key_id ) {
		return new WP_Error( 'NoKey', 'Missing Key ID', array( 'status' => 401 ) );
	}
	if ( ! isset( $team_id ) || '' === $team_id ) {
		return new WP_Error( 'NoKey', 'Missing Team ID', array( 'status' => 401 ) );
	}
	if ( 10 !== strlen( $key_id ) ) {
		return new WP_Error( 'InvalidKey', 'Invalid Key ID', array( 'status' => 401 ) );
	}
	if ( 10 !== strlen( $team_id ) ) {
		return new WP_Error( 'InvalidKey', 'Invalid Team ID', array( 'status' => 401 ) );
	}
	if (
		0 !== strpos( $private_key, '-----BEGIN PRIVATE KEY-----' )
		&& ! strpos( $private_key, '-----END PRIVATE KEY-----' )
	) {
		return new WP_Error( 'InvalidKey', 'Invalid Private Key', array( 'status' => 401 ) );
	}

	$header = array(
		'alg' => 'ES256',
		'typ' => 'JWT',
		'kid' => $key_id,
	);

	$body = array(
		'iss'    => $team_id,
		'iat'    => time(),
		'exp'    => time() + 30,
		'origin' => get_fqdn_from_url( get_site_url() ),
	);

	// exlude the origin restriction from the JWT for local environemts
	// this is to allow tools like wp-env or browsersync to work since the url
	// is not the same as the site url.
	if ( wp_get_environment_type() === 'local' ) {
		unset( $body['origin'] );
	}

	$payload = encode( wp_json_encode( $header ) ) . '.' . encode( wp_json_encode( $body ) );

	$key = openssl_pkey_get_private( $private_key );
	if ( ! $key ) {
		return new WP_Error( 'InvalidKey', 'Invalid Private Key', array( 'status' => 401 ) );
	}

	if ( ! openssl_sign( $payload, $signature, $key, OPENSSL_ALGO_SHA256 ) ) {
		return new WP_Error( 'SignError', 'Signing Failed', array( 'status' => 500 ) );
	}

	$response = $payload . '.' . encode( $signature );
	return new WP_REST_Response( $response, 200 );
}

/**
 * Get the Fully Qualified Domain Name from the URL.
 *
 * @param string $url URL.
 */
function get_fqdn_from_url( $url ) {
	$parsed_url = wp_parse_url( $url );

	return sprintf(
		'%1$s://%2$s',
		$parsed_url['scheme'] ? $parsed_url['scheme'] : 'http',
		$parsed_url['host']
	);
}
