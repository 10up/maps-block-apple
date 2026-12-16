<?php
/**
 * Registers the blocks and passes the front end what it needs to load a map.
 *
 * @package tenup\Maps_Block_Apple
 */

namespace tenup\Maps_Block_Apple;

add_action( 'init', __NAMESPACE__ . '\register_blocks' );
/**
 * Registers the Apple Maps block and its marker block.
 */
function register_blocks() {
	register_block_type( MAPS_BLOCK_APPLE_PATH . 'build/blocks/map' );
	register_block_type( MAPS_BLOCK_APPLE_PATH . 'build/blocks/marker' );
}

/**
 * Builds a link that opens a location in Apple Maps.
 *
 * @param array $marker Marker attributes.
 * @return string
 */
function get_place_url( $marker ) {
	$args = array(
		'coordinate' => $marker['latitude'] . ',' . $marker['longitude'],
	);

	if ( ! empty( $marker['title'] ) ) {
		$args['name'] = $marker['title'];
	}

	if ( ! empty( $marker['placeId'] ) ) {
		$args['place-id'] = $marker['placeId'];
	}

	return add_query_arg( array_map( 'rawurlencode', $args ), 'https://maps.apple.com/place' );
}

/**
 * Renders one marker as a list item.
 *
 * The list is what visitors see until the map has loaded, and what they keep
 * when it cannot load. The script reads each marker from `data-marker`.
 *
 * @param array $attributes Marker attributes.
 * @return string
 */
function render_marker( $attributes ) {
	if ( ! isset( $attributes['latitude'], $attributes['longitude'] ) ) {
		return '';
	}

	$marker = array(
		'latitude'  => (float) $attributes['latitude'],
		'longitude' => (float) $attributes['longitude'],
	);

	foreach ( array( 'title', 'subtitle', 'placeId', 'color', 'glyphColor', 'glyphText', 'glyphImage' ) as $key ) {
		if ( ! empty( $attributes[ $key ] ) && is_string( $attributes[ $key ] ) ) {
			$marker[ $key ] = $attributes[ $key ];
		}
	}

	$title = $marker['title'] ?? __( 'Open in Apple Maps', 'maps-block-apple' );

	return sprintf(
		'<li class="wp-block-tenup-maps-block-apple-marker" data-marker="%1$s"><a href="%2$s">%3$s</a>%4$s</li>',
		esc_attr( wp_json_encode( $marker ) ),
		esc_url( get_place_url( $marker ) ),
		esc_html( $title ),
		isset( $marker['subtitle'] ) ? ' <span>' . esc_html( $marker['subtitle'] ) . '</span>' : ''
	);
}
