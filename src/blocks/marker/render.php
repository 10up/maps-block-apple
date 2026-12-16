<?php
/**
 * Map marker block markup.
 *
 * @package tenup\Maps_Block_Apple
 *
 * @var array $attributes Block attributes.
 */

// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in render_marker().
echo tenup\Maps_Block_Apple\render_marker( $attributes );
