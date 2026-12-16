<?php
/**
 * Apple Maps block markup.
 *
 * @package tenup\Maps_Block_Apple
 *
 * @var array  $attributes Block attributes.
 * @var string $content    Rendered marker blocks, or the saved markup of a pre-2.0 block.
 */

namespace tenup\Maps_Block_Apple;

// Blocks saved before 2.0 kept their settings in the markup and relied on these defaults.
$is_legacy = str_contains( $content, 'data-latitude=' );

if ( $is_legacy ) {
	$attributes += array(
		'latitude'  => 51.48762585296625,
		'longitude' => -0.1326724377053381,
	);
}

if ( ! isset( $attributes['latitude'], $attributes['longitude'] ) ) {
	return;
}

$markers = $is_legacy ? '' : $content;

foreach ( $attributes['markers'] ?? array() as $marker ) {
	$markers .= render_marker( (array) $marker );
}

$settings = array_diff_key( $attributes, array_flip( array( 'markers', 'height', 'style', 'align', 'className', 'metadata', 'lock' ) ) );

wp_interactivity_config(
	'tenup/maps-block-apple',
	array( 'tokenUrl' => rest_url( MAPS_BLOCK_APPLE_REST_NAMESPACE . '/token' ) )
);

$wrapper = array(
	'data-wp-interactive' => 'tenup/maps-block-apple',
	'data-wp-context'     => wp_json_encode( $settings, JSON_HEX_TAG | JSON_HEX_AMP ),
	'data-wp-init'        => 'callbacks.init',
);

if ( ! empty( $attributes['height'] ) ) {
	$wrapper['style'] = 'min-height:' . (int) $attributes['height'] . 'px';
}
?>
<div <?php echo get_block_wrapper_attributes( $wrapper ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<div class="wp-block-tenup-maps-block-apple__map"></div>
	<?php if ( $markers ) : ?>
		<ul class="wp-block-tenup-maps-block-apple__places">
			<?php
			// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- marker markup is escaped in render_marker().
			echo $markers;
			?>
		</ul>
	<?php endif; ?>
</div>
