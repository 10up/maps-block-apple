<?php
/**
 * Tests the markup the map and marker blocks render.
 *
 * @package tenup\Maps_Block_Apple
 */

namespace tenup\Maps_Block_Apple\Tests\Integration;

use WP_HTML_Tag_Processor;
use WP_UnitTestCase;

/**
 * Tests the front-end markup of the blocks.
 */
class RenderTest extends WP_UnitTestCase {

	/**
	 * Reads the settings the view script receives from rendered markup.
	 *
	 * @param string $html Rendered block.
	 * @return array Map settings.
	 */
	private static function get_settings( string $html ): array {
		$tags = new WP_HTML_Tag_Processor( $html );
		self::assertTrue( $tags->next_tag( array( 'class_name' => 'wp-block-tenup-maps-block-apple' ) ) );
		self::assertSame( 'tenup/maps-block-apple', $tags->get_attribute( 'data-wp-interactive' ) );

		return json_decode( $tags->get_attribute( 'data-wp-context' ), true );
	}

	/**
	 * Reads the markers the view script receives from rendered markup.
	 *
	 * @param string $html Rendered block.
	 * @return array[] Marker data, in order.
	 */
	private static function get_markers( string $html ): array {
		$tags    = new WP_HTML_Tag_Processor( $html );
		$markers = array();

		while ( $tags->next_tag( 'li' ) ) {
			$markers[] = json_decode( $tags->get_attribute( 'data-marker' ), true );
		}

		return $markers;
	}

	/**
	 * A block nobody picked a location for renders nothing.
	 */
	public function test_block_without_a_location_renders_nothing(): void {
		$this->assertSame( '', trim( do_blocks( '<!-- wp:tenup/maps-block-apple /-->' ) ) );
	}

	/**
	 * The map hands its settings to the view script and lists its places
	 * as links for visitors without JavaScript.
	 */
	public function test_map_renders_settings_and_a_list_of_places(): void {
		$html = do_blocks(
			'<!-- wp:tenup/maps-block-apple {"latitude":48.8584,"longitude":2.2945,"zoom":12,"mapType":"hybrid"} -->'
			. '<!-- wp:tenup/maps-block-apple-marker {"latitude":48.8584,"longitude":2.2945,"title":"Eiffel <b>Tower</b>","subtitle":"Paris","placeId":"I1234"} /-->'
			. '<!-- /wp:tenup/maps-block-apple -->'
		);

		$settings = self::get_settings( $html );
		$this->assertSame( 48.8584, $settings['latitude'] );
		$this->assertSame( 12, $settings['zoom'] );
		$this->assertSame( 'hybrid', $settings['mapType'] );
		$this->assertArrayNotHasKey( 'markers', $settings );

		$markers = self::get_markers( $html );
		$this->assertCount( 1, $markers );
		$this->assertSame( 'I1234', $markers[0]['placeId'] );

		$tags = new WP_HTML_Tag_Processor( $html );
		$this->assertTrue( $tags->next_tag( 'a' ) );
		$this->assertStringStartsWith( 'https://maps.apple.com/place?', $tags->get_attribute( 'href' ) );
		$this->assertStringContainsString( 'place-id=I1234', $tags->get_attribute( 'href' ) );
		$this->assertStringNotContainsString( '<b>', $html );
	}

	/**
	 * Content saved before 2.0 that nobody opened in the editor since keeps
	 * its location, markers and height.
	 */
	public function test_content_saved_before_2_0_keeps_rendering(): void {
		$html = do_blocks(
			'<!-- wp:tenup/maps-block-apple {"latitude":40.7128,"longitude":-74.006,"height":"300","markers":[{"latitude":40.7128,"longitude":-74.006,"title":"Office"}]} -->'
			. '<div class="wp-block-tenup-maps-block-apple" data-latitude="40.7128" data-longitude="-74.006" style="height:300px"><div class="marker-annotation" data-title="Office"></div></div>'
			. '<!-- /wp:tenup/maps-block-apple -->'
		);

		$this->assertSame( 40.7128, self::get_settings( $html )['latitude'] );
		$this->assertSame( 'Office', self::get_markers( $html )[0]['title'] );
		$this->assertStringContainsString( 'min-height:300px', $html );
		$this->assertStringNotContainsString( 'marker-annotation', $html );
	}

	/**
	 * Before 2.0 a block left at its default location saved no coordinates.
	 */
	public function test_content_saved_before_2_0_at_the_default_location_keeps_rendering(): void {
		$html = do_blocks(
			'<!-- wp:tenup/maps-block-apple -->'
			. '<div class="wp-block-tenup-maps-block-apple" data-latitude="51.48762585296625" data-longitude="-0.1326724377053381"></div>'
			. '<!-- /wp:tenup/maps-block-apple -->'
		);

		$this->assertSame( 51.48762585296625, self::get_settings( $html )['latitude'] );
	}
}
