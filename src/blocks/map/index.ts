import { InnerBlocks } from '@wordpress/block-editor';
import { registerBlockType, type BlockConfiguration } from '@wordpress/blocks';
import { createElement } from '@wordpress/element';

import metadata from './block.json';
import { deprecated } from './deprecated';
import { BlockEdit } from './edit';
import { icon } from './icon';
import type { MapAttributes } from './types';

// Marker blocks read the map from React context, so both blocks must ship in one script.
import '../marker';
import './style.scss';
import './editor.scss';

registerBlockType( metadata as unknown as BlockConfiguration< MapAttributes >, {
	icon,
	edit: BlockEdit,
	save: () => createElement( InnerBlocks.Content ),
	deprecated: deprecated as never,
} );
