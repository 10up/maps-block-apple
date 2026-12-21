<?php
/**
 * Plugin Name:       Block for Apple Maps
 * Plugin URI:        https://github.com/10up/maps-block-apple
 * Description:       An Apple Maps block for the WordPress block editor (Gutenberg).
 * Version:           1.1.6
 * Requires at least: 7.0
 * Requires PHP:      8.2
 * Author:            10up
 * Author URI:        https://10up.com
 * License:           GPL-2.0-or-later
 * License URI:       https://spdx.org/licenses/GPL-2.0-or-later.html
 * Text Domain:       maps-block-apple
 *
 * @package           tenup\Maps_Block_Apple
 */

namespace tenup\Maps_Block_Apple;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Useful global constants.
define( 'MAPS_BLOCK_APPLE_VERSION', '1.1.6' );
define( 'MAPS_BLOCK_APPLE_URL', plugin_dir_url( __FILE__ ) );
define( 'MAPS_BLOCK_APPLE_PATH', __DIR__ . '/' );
define( 'MAPS_BLOCK_APPLE_INC', MAPS_BLOCK_APPLE_PATH . 'includes/' );
define( 'MAPS_BLOCK_APPLE_BASENAME', plugin_basename( __FILE__ ) );


// Validate Environment.
$maps_block_apple_environment_ok = require __DIR__ . '/includes/environment-validation.php';
if ( ! $maps_block_apple_environment_ok ) {
	return;
}


/**
 * Add options
 *
 * @return void
 */
function add_options() {
	add_option( 'maps_block_apple_team_id' );
	add_option( 'maps_block_apple_key_id' );
	add_option( 'maps_block_apple_private_key' );
}
add_action( 'init', __NAMESPACE__ . '\add_options' );

require_once __DIR__ . '/includes/block-assets.php';
require_once __DIR__ . '/includes/rest-routes.php';
require_once __DIR__ . '/includes/settings.php';

// Initialize the settings page.
Settings\setup();
