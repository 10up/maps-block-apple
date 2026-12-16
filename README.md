# Block for Apple Maps

![Apple Maps Block](https://github.com/10up/maps-block-apple/blob/develop/.wordpress-org/banner-1544x500.png)

[![Support Level](https://img.shields.io/badge/support-stable-blue.svg)](#support-level) ![Required PHP Version](https://img.shields.io/wordpress/plugin/required-php/maps-block-apple?label=Requires%20PHP) ![Required WP Version](https://img.shields.io/wordpress/plugin/wp-version/maps-block-apple?label=Requires%20WordPress) ![WordPress tested up to version](https://img.shields.io/wordpress/plugin/tested/maps-block-apple?label=WordPress) [![GPL-2.0-or-later License](https://img.shields.io/github/license/10up/maps-block-apple.svg)](https://github.com/10up/maps-block-apple/blob/develop/LICENSE.md) [![Dependency Review](https://github.com/10up/maps-block-apple/actions/workflows/dependency-review.yml/badge.svg)](https://github.com/10up/maps-block-apple/actions/workflows/dependency-review.yml) [![Test](https://github.com/10up/maps-block-apple/actions/workflows/test.yml/badge.svg)](https://github.com/10up/maps-block-apple/actions/workflows/test.yml) [![Linting](https://github.com/10up/maps-block-apple/actions/workflows/linting.yml/badge.svg)](https://github.com/10up/maps-block-apple/actions/workflows/linting.yml) [![Code scanning - action](https://github.com/10up/maps-block-apple/actions/workflows/codeql-analysis.yml/badge.svg)](https://github.com/10up/maps-block-apple/actions/workflows/codeql-analysis.yml) [![WordPress Plugin Version](https://img.shields.io/wordpress/plugin/v/maps-block-apple?logo=wordpress&logoColor=FFFFFF&label=Playground%20Demo&labelColor=3858E9&color=3858E9)](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/10up/maps-block-apple/develop/.wordpress-org/blueprints/blueprint.json)

> An Apple Maps block for the WordPress block editor (Gutenberg).

## Overview

**Disclaimer:** _Apple Maps, MapKit JS, and the Apple logo are trademarks of Apple Inc.  Apple Maps may not be available in all countries or regions._

This plugin integrates Apple's [MapKit JS](https://developer.apple.com/maps/mapkitjs/) into an "Apple Maps" block in the WordPress block editor (Gutenberg).  You will need an [Apple Developer Program](https://developer.apple.com/programs/) account and a MapKit JS token to connect the block to Apple Maps.  Note that the Apple Developer Program has an annual fee of 99 USD, in local currency where available.  Prices may vary by region and are listed in local currency during the enrollment process.  [Fee waivers are available for the Apple Developer Program for eligible organizations](https://developer.apple.com/support/membership-fee-waiver/).

![Block settings](.wordpress-org/screenshot-1.png "Example of Apple Maps block in the new WordPress editor")

### What the block does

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

## Requirements

* PHP 8.2+
* [WordPress](http://wordpress.org/) 7.1+
* Due to the requirements applied by Apple to use Apple Maps ([MapkitJS](https://developer.apple.com/maps/mapkitjs/)), Apple Maps for WordPress requires an [Apple Developer](https://developer.apple.com/) [account](https://developer.apple.com/account/) and enrollment within the [Apple Developer Program](https://developer.apple.com/programs/).

## Installation

1. Install the plugin via the plugin installer, either by searching for it or uploading a .ZIP file.
1. Activate the plugin.
1. Insert the Apple Maps block and paste your MapKit JS token.
1. Use Apple Maps for WordPress!

## Configuration

The block needs a MapKit JS token to talk to Apple Maps.

1. [Enroll in the Apple Developer Program](https://developer.apple.com/programs/enroll/) if you haven't already.
1. Open [Maps tokens](https://developer.apple.com/account/resources/services/maps-tokens) in your Apple Developer account and create a MapKit JS token.  Restrict it to your site's domain.
1. Paste the token into the Apple Maps block the first time you insert it, or under Settings › Connectors.

To keep the token out of the database, define it in `wp-config.php` or as an environment variable instead:

```php
define( 'MAPS_BLOCK_APPLE_TOKEN', 'your-token' );
```

### Upgrading from 1.x

Sites that saved a Private Key, Key ID and Team ID in 1.x keep working: the plugin goes on signing tokens with them until you add a MapKit JS token, and the old settings page stays available under Settings › Block for Apple Maps for as long as those credentials are saved.  Existing maps keep rendering as they are and are converted to the new format the next time you open their post in the editor.

## Frequently Asked Questions

### Can I use my MapKit JS token on a different domain?

Only if the token allows it.  A token restricted to a domain is rejected everywhere else, and the block says so in the editor.  For local or staging sites, create a separate token for that domain or one without a domain restriction.

### How do I replace my token?

Create the new token in your Apple Developer account, save it under Settings › Connectors, then delete the old one.  Maps keep working during the switch.

### Are there any MapKit JS rate limits?

There is a free daily limit of 250,000 map views and 25,000 service calls per the Apple Developer Program membership.  For additional MapKit JS capacity needs you will need to [contact Apple directly](https://developer.apple.com/contact/request/mapkitjs/).

### Can I see how many map views and service requests are with my MapKit JS token?

Yes, you can track your MapKit JS useage on the [MapKit JS Developer Dashboard](https://maps.developer.apple.com/).  You can also monitor map initializations and service requests in realtime, or see up to a year of activity by day, week, month, or year via the MapKit JS Dashboard.

![Block marker settings](.wordpress-org/screenshot-2.png "Example of Apple Maps block showing Marker settings in the new WordPress editor")

### Where do I report security bugs found in this plugin?

Please report security bugs found in the source code of the Block for Apple Maps plugin through the [Patchstack Vulnerability Disclosure  Program](https://patchstack.com/database/vdp/6c456c3d-5e43-4e4c-a79b-9114c249140e).  The Patchstack team will assist you with verification, CVE assignment, and notify the developers of this plugin.

## Support Level

**Stable:** 10up is not planning to develop any new features for this, but will still respond to bug reports and security concerns. We welcome PRs, but any that include new features should be small and easy to integrate and should not include breaking changes. We otherwise intend to keep this tested up to the most recent version of WordPress.

## Changelog

A complete listing of all notable changes to Apple Maps for WordPress are documented in [CHANGELOG.md](https://github.com/10up/maps-block-apple/blob/develop/CHANGELOG.md).

## Contributing

Please read [CODE_OF_CONDUCT.md](https://github.com/10up/maps-block-apple/blob/develop/CODE_OF_CONDUCT.md) for details on our code of conduct, [CONTRIBUTING.md](https://github.com/10up/maps-block-apple/blob/develop/CONTRIBUTING.md) for details on the process for submitting pull requests to us, and [CREDITS.md](https://github.com/10up/maps-block-apple/blob/develop/CREDITS.md) for a listing of maintainers of, contributors to, and libraries used by Apple Maps for WordPress.

## Like what you see?

<a href="http://10up.com/contact/"><img src="https://github.com/10up/.github/blob/trunk/profile/10up-github-banner.jpg" width="850" alt="Work with the 10up WordPress Practice at Fueled"></a>
