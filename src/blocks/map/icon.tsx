import { SVG, Path } from '@wordpress/primitives';

export const icon = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Path
			fillRule="evenodd"
			clipRule="evenodd"
			d="m9.1 4.2 6 2 4.9-2v13.6l-5.1 2-6-2-4.9 2V6.2l5.1-2Zm.65 1.8v10.45l4.5 1.5V7.5l-4.5-1.5Zm-1.5.1L5.5 7.2v10.4l2.75-1.1V6.1Zm7.5 1.4v10.4l2.75-1.1V6.4l-2.75 1.1Z"
		/>
	</SVG>
);

// Four corners closing in on a point: "frame everything".
export const fitIcon = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Path d="M5 5h5v1.5H6.5V10H5V5Zm9 0h5v5h-1.5V6.5H14V5ZM5 14h1.5v3.5H10V19H5v-5Zm12.5 0H19v5h-5v-1.5h3.5V14ZM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z" />
	</SVG>
);
