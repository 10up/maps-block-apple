/**
 * ESLint flat config. Extends the `@wordpress/scripts` default config.
 */

/**
 * WordPress dependencies
 */
import defaultConfig from '@wordpress/scripts/config/eslint.config.cjs';

export default [
	{
		ignores: [
			'artifacts/**',
			'build/**',
			'dist/**',
			'node_modules/**',
			'release/**',
			'vendor/**',
		],
	},
	...defaultConfig,
	{
		files: [ 'src/**/*.js' ],
		languageOptions: {
			globals: {
				// MapKit JS, loaded from Apple's CDN before the block's scripts.
				mapkit: 'writable',
				CustomEvent: 'readonly',
				Event: 'readonly',
			},
		},
		settings: {
			// Provided by WordPress at runtime (the build marks them as externals).
			'import/core-modules': [
				'@wordpress/api-fetch',
				'@wordpress/block-editor',
				'@wordpress/blocks',
				'@wordpress/components',
				'@wordpress/compose',
				'@wordpress/data',
				'@wordpress/dom-ready',
				'@wordpress/element',
				'@wordpress/i18n',
			],
		},
	},
];
