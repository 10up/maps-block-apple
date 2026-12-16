=== Block for Apple Maps ===
Contributors:      10up, helen, welcher, fabiankaegy, dinhtungdu, jeffpaul
Tags:              apple maps, map block, block
Requires at least: 7.1
Tested up to:      7.2
Stable tag:        1.1.6
License:           GPL-2.0-or-later
License URI:       https://spdx.org/licenses/GPL-2.0-or-later.html

An Apple Maps block for the WordPress block editor (Gutenberg).

== Description ==

**Disclaimer:** _Apple Maps, MapKit JS, and the Apple logo are trademarks of Apple Inc.  Apple Maps may not be available in all countries or regions._

This plugin integrates Apple's [MapKit JS](https://developer.apple.com/maps/mapkitjs/) into an "Apple Maps" block in the WordPress block editor (Gutenberg).  You will need an [Apple Developer Program](https://developer.apple.com/programs/) account and a MapKit JS token to connect the block to Apple Maps.  Note that the Apple Developer Program has an annual fee of 99 USD, in local currency where available.  Prices may vary by region and are listed in local currency during the enrollment process.  [Fee waivers are available for the Apple Developer Program for eligible organizations](https://developer.apple.com/support/membership-fee-waiver/).

= What the block does =

* Search Apple Maps for a place or an address and drop it on the map, from the block itself.
* Every marker is its own block: select it on the map or in List View, drag the pin to move it, and set its title, subtitle, symbol, icon and colours.
* Markers added from search show Apple's place card (address, phone, website and a link to Apple Maps) when a visitor selects them.
* Draw the driving, walking or cycling route from each marker to the next, with its travel time and length.
* Show only the kinds of places you pick (museums, parks, restaurants and so on), and let visitors select any place on the map to read its details.
* Keep every marker in view on any screen size, and set an accent colour for the map's controls and routes.
* Optional Look Around preview, marker clustering, dark, light or automatic appearance, and standard, muted, hybrid and satellite maps.
* Choose which controls visitors get: zoom buttons, compass, scale, map type switcher and a "show my location" button, and whether they can move, zoom and rotate the map.
* Size, aspect ratio, border, shadow and margin come from the standard block controls.
* Maps load only when they scroll into view. Without JavaScript, visitors get a list of the places with links to Apple Maps.

== Installation ==

1. Install the plugin via the plugin installer, either by searching for it or uploading a .ZIP file.
1. Activate the plugin.
1. Insert the Apple Maps block and paste your MapKit JS token.
1. Use Apple Maps for WordPress!

== Configuration ==

The block needs a MapKit JS token to talk to Apple Maps.

1. [Enroll in the Apple Developer Program](https://developer.apple.com/programs/enroll/) if you haven't already.
1. Open [Maps tokens](https://developer.apple.com/account/resources/services/maps-tokens) in your Apple Developer account and create a MapKit JS token.  Restrict it to your site's domain.
1. Paste the token into the Apple Maps block the first time you insert it, or under Settings › Connectors.

To keep the token out of the database, define it in `wp-config.php` or as an environment variable instead:

`define( 'MAPS_BLOCK_APPLE_TOKEN', 'your-token' );`

=== Upgrading from 1.x ===

Sites that saved a Private Key, Key ID and Team ID in 1.x keep working: the plugin goes on signing tokens with them until you add a MapKit JS token, and the old settings page stays available under Settings › Block for Apple Maps for as long as those credentials are saved.  Existing maps keep rendering as they are and are converted to the new format the next time you open their post in the editor.

== Frequently Asked Questions ==

= Can I use my MapKit JS token on a different domain? =

Only if the token allows it.  A token restricted to a domain is rejected everywhere else, and the block says so in the editor.  For local or staging sites, create a separate token for that domain or one without a domain restriction.

= How do I replace my token? =

Create the new token in your Apple Developer account, save it under Settings › Connectors, then delete the old one.  Maps keep working during the switch.

= Are there any MapKit JS rate limits? =

There is a free daily limit of 250,000 map views and 25,000 service calls per the Apple Developer Program membership.  For additional MapKit JS capacity needs you will need to [contact Apple directly](https://developer.apple.com/contact/request/mapkitjs/).

= Can I see how many map views and service requests are with my MapKit JS token? =

Yes, you can track your MapKit JS useage on the [MapKit JS Developer Dashboard](https://maps.developer.apple.com/).  You can also monitor map initializations and service requests in realtime, or see up to a year of activity by day, week, month, or year via the MapKit JS Dashboard.

= Where do I report security bugs found in this plugin? =

Please report security bugs found in the source code of the Block for Apple Maps plugin through the [Patchstack Vulnerability Disclosure  Program](https://patchstack.com/database/vdp/6c456c3d-5e43-4e4c-a79b-9114c249140e).  The Patchstack team will assist you with verification, CVE assignment, and notify the developers of this plugin.

== Screenshots ==

1. Block settings
2. Block marker settings
3. Block initial install view showing MapKit JS credential fields
4. Block settings page showing MapKit JS credential fields

== Changelog ==

= 1.1.6 - 2026-09-16 =

**Changed**

- Bump WordPress tested-up-to version 7.1 (props [@peterwilsoncc](https://github.com/peterwilsoncc), [@dkotter](https://github.com/dkotter), [@fabiankaegy](https://github.com/fabiankaegy), [@jeffpaul](https://github.com/jeffpaul) via [#254](https://github.com/10up/maps-block-apple/pull/254), [#262](https://github.com/10up/maps-block-apple/pull/262), [#272](https://github.com/10up/maps-block-apple/pull/272)).
- Bump WordPress minimum supported version to 6.9 (props [@jeffpaul](https://github.com/jeffpaul), [@dkotter](https://github.com/dkotter) via [#272](https://github.com/10up/maps-block-apple/pull/272)).
- Update node version for building plugin to version 20 (props [@peterwilsoncc](https://github.com/peterwilsoncc), [@dkotter](https://github.com/dkotter) via [#256](https://github.com/10up/maps-block-apple/pull/256)).
- Update NPM dependencies via `npm audit fix` (props [@peterwilsoncc](https://github.com/peterwilsoncc), [@dkotter](https://github.com/dkotter) via [#256](https://github.com/10up/maps-block-apple/pull/256)).

**Fixed**

- Remove unneeded echo statements (props [@DAnn2012](https://github.com/DAnn2012), [@dkotter](https://github.com/dkotter) via [#248](https://github.com/10up/maps-block-apple/pull/248)).
- Add missing dependencies to React hooks (props [@peterwilsoncc](https://github.com/peterwilsoncc), [@dkotter](https://github.com/dkotter) via [#256](https://github.com/10up/maps-block-apple/pull/256)).

= 1.1.5 - 2025-07-14 =

* **Note that this release bumps the WordPress minimum version from 6.4 to 6.6.**

* **Changed:** Bump WordPress "tested up to" version 6.8 (props [@sudip-md](https://github.com/sudip-md), [@mehidi258](https://github.com/mehidi258), [@jeffpaul](https://github.com/jeffpaul), [@dkotter](https://github.com/dkotter), [@peterwilsoncc](https://github.com/peterwilsoncc), [@Rishabh-fueled](https://github.com/@Rishabh-fueled) via [#229](https://github.com/10up/maps-block-apple/pull/229), [#230](https://github.com/10up/maps-block-apple/pull/230), [#237](https://github.com/10up/maps-block-apple/pull/237), [#238](https://github.com/10up/maps-block-apple/pull/238)).
* **Changed:** Bump WordPress minimum supported version to 6.6 (props [@sudip-md](https://github.com/sudip-md), [@mehidi258](https://github.com/mehidi258), [@jeffpaul](https://github.com/jeffpaul), [@dkotter](https://github.com/dkotter), [@peterwilsoncc](https://github.com/peterwilsoncc), [@Rishabh-fueled](https://github.com/@Rishabh-fueled) via [#229](https://github.com/10up/maps-block-apple/pull/229), [#230](https://github.com/10up/maps-block-apple/pull/230), [#238](https://github.com/10up/maps-block-apple/pull/238)).
* **Fixed:** Block crash when no Apple Maps credentials are configured (props [@elvismdev](https://github.com/elvismdev), [@peterwilsoncc](https://github.com/peterwilsoncc) via [#233](https://github.com/10up/maps-block-apple/pull/233)).
* **Security:** Bump `braces` from 3.0.2 to 3.0.3, `express` from 4.18.2 to 4.19.2, `webpack` from 5.89.0 to 5.94.0 and `webpack-dev-middleware` from 5.3.3 to 5.3.4 (props [@dependabot](https://github.com/apps/dependabot), [@faisal-alvi](https://github.com/faisal-alvi) via [#224](https://github.com/10up/maps-block-apple/pull/224)).
* **Security:** Bump `@wordpress/scripts` from 27.9.0 to 30.6.0, `body-parser` from 1.20.2 to 1.20.3, `express` from 4.19.2 to 4.21.1, `ws` from 7.5.9 to 8.18.0, `send` from 0.18.0 to 0.19.0 and `serve-static` from 1.15.0 to 1.16.2 (props [@dependabot](https://github.com/apps/dependabot), [@peterwilsoncc](https://github.com/peterwilsoncc) via [#231](https://github.com/10up/maps-block-apple/pull/231)).
* **Security:** Bump `@wordpress/e2e-test-utils-playwright` from 1.13.0 to 1.18.0, `serialize-javascript` from 6.0.1 to 6.0.2, `mocha` from 10.2.0 to 11.1.0 and removes `cookie` (props [@dependabot](https://github.com/apps/dependabot), [@peterwilsoncc](https://github.com/peterwilsoncc) via [#234](https://github.com/10up/maps-block-apple/pull/234)).
* **Security:** Bump `axios` from 1.7.4 to 1.9.0 and `http-proxy-middleware` from 2.0.6 to 2.0.9 (props [@dependabot](https://github.com/apps/dependabot), [@peterwilsoncc](https://github.com/peterwilsoncc) via [#241](https://github.com/10up/maps-block-apple/pull/241)).

= Earlier versions =
For the changelog of earlier versions, please refer to the [changelog on github.com](https://github.com/10up/maps-block-apple/blob/develop/CHANGELOG.md).

== Upgrade Notice ==

= 2.0.0 =

* Requires WordPress 7.1.  Maps and saved credentials from 1.x keep working; a MapKit JS token under Settings › Connectors replaces the Private Key, Key ID and Team ID.

= 1.1.6 =

* Note that this version bumps the minimum WordPress version from 6.6 to 6.9.

= 1.1.5 =

* Note that this version bumps the minimum WordPress version from 6.4 to 6.6.

= 1.1.4 =

* Note that this version bumps the minimum WordPress version from 5.8 to 6.4

= 1.1.1 =

* Note that this version bumps the PHP minimum supported version from 5.6 to 7.4

= 1.1.0 =

* Note that this version bumps the minimum WordPress version from 5.2 to 5.8.
