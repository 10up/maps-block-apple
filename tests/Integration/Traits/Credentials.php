<?php
/**
 * Shared helpers for tests that need MapKit credentials or tokens.
 *
 * @package tenup\Maps_Block_Apple
 */

namespace tenup\Maps_Block_Apple\Tests\Integration\Traits;

/**
 * Builds credentials in the shape the plugin stores them and decodes the
 * tokens it issues. The keys are generated per test run; they are not Apple
 * credentials.
 */
trait Credentials {

	/**
	 * Key ID used in valid credentials. MapKit key IDs are 10 characters.
	 *
	 * @var string
	 */
	protected static $key_id = 'KEYID12345';

	/**
	 * Team ID used in valid credentials. Apple team IDs are 10 characters.
	 *
	 * @var string
	 */
	protected static $team_id = 'TEAMID1234';

	/**
	 * Generates a P-256 private key as a PKCS #8 PEM, the format of the .p8
	 * keys Apple issues for MapKit JS.
	 *
	 * @return string PEM-encoded private key.
	 */
	protected static function generate_private_key(): string {
		$key = openssl_pkey_new(
			array(
				'private_key_type' => OPENSSL_KEYTYPE_EC,
				'curve_name'       => 'prime256v1',
			)
		);
		openssl_pkey_export( $key, $pem );

		return $pem;
	}

	/**
	 * Returns a complete, well-formed credential set.
	 *
	 * @return array Credentials keyed as in the `maps_block_apple` option.
	 */
	protected static function valid_credentials(): array {
		return array(
			'private_key' => self::generate_private_key(),
			'key_id'      => self::$key_id,
			'team_id'     => self::$team_id,
		);
	}

	/**
	 * Decodes one base64url-encoded JWT segment.
	 *
	 * @param string $segment Encoded segment.
	 * @return array Decoded JSON object.
	 */
	protected static function decode_segment( string $segment ): array {
		// phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode -- Decoding a JWT segment.
		return json_decode( base64_decode( strtr( $segment, '-_', '+/' ) ), true );
	}
}
