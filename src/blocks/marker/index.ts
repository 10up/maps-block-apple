import { registerBlockType, type BlockConfiguration } from '@wordpress/blocks';
import { mapMarker } from '@wordpress/icons';

import metadata from './block.json';
import { BlockEdit, type MarkerAttributes } from './edit';

registerBlockType(
	metadata as unknown as BlockConfiguration< MarkerAttributes >,
	{
		icon: mapMarker,
		edit: BlockEdit,
		save: () => null,
		// Name the marker after its place in List View and the breadcrumb.
		__experimentalLabel: ( { title }: MarkerAttributes ) => title,
	}
);
