<?php
/**
 * Register Block Assets
 *
 * @package tenup\Maps_Block_Apple
 */

namespace tenup\Maps_Block_Apple;

use WP_Error;
use WP_REST_Response;
use function tenup\Maps_Block_Apple\Settings\get_setting;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'MAPS_BLOCK_APPLE_VERSION_REST_NAMESPACE', 'MapsBlockApple/v1' );


add_action( 'rest_api_init', __NAMESPACE__ . '\add_endpoints' );
/**
 * Add custom rest endpoints
 *
 * @return void
 */
function add_endpoints() {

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
 * @param string $unencoded_string String to be encoded.
 * @return string
 */
function encode( $unencoded_string ) {
	// phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- required for JWT.
	$response = strtr( base64_encode( $unencoded_string ), '+/', '-_' );
	return rtrim( $response, '=' );
}

/**
 * MapKit get JWT.
 *
 * @return WP_REST_Response|WP_Error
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
 * @return string
 */
function get_fqdn_from_url( $url ) {
	$parsed_url = wp_parse_url( $url );

	return sprintf(
		'%1$s://%2$s',
		$parsed_url['scheme'] ? $parsed_url['scheme'] : 'http',
		$parsed_url['host']
	);
}
