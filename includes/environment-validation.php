<?php
/**
 * This file is used to validate the environment.
 *
 * @package tenup\Maps_Block_Apple
 * @since   1.1.6
 */

namespace tenup\Maps_Block_Apple;

use TenUP_Maps_Block_Apple_Environment_Validation_Tools\Validator;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! is_readable( __DIR__ . '/../10up-lib/wp-compat-validation-tool/src/Validator.php' ) ) {
	return false;
}

require_once __DIR__ . '/../10up-lib/wp-compat-validation-tool/src/Validator.php';

$compat_checker = new Validator(); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- Existing global; renaming it could break code that reads it.
$compat_checker
	->set_plugin_name( 'Block for Apple Maps' )
	->set_php_min_required_version( '8.2' );

if ( ! $compat_checker->is_plugin_compatible() ) {
	return false;
}

return true;
