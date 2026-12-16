import {
	Button,
	ExternalLink,
	Notice,
	Placeholder,
	TextControl,
} from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { icon } from '../icon';
import { connect } from '../use-mapkit';

const TOKEN_URL =
	'https://developer.apple.com/account/resources/services/maps-tokens';

interface ConnectProps {
	doc: Document;
	// What MapKit answered when it refused the stored token.
	error?: string;
}

/**
 * Setup state: asks for the MapKit JS token before any map can be shown.
 *
 * @param props       Component props.
 * @param props.doc   Editor canvas document.
 * @param props.error Why the stored token did not work, if one is stored.
 */
export function Connect( { doc, error }: ConnectProps ) {
	const [ token, setToken ] = useState( '' );
	const [ isSaving, setIsSaving ] = useState( false );
	const [ saveError, setSaveError ] = useState( '' );
	const { saveEntityRecord } = useDispatch( coreStore );
	const canConnect = useSelect(
		( select ) =>
			select( coreStore ).canUser( 'update', {
				kind: 'root',
				name: 'site',
			} ),
		[]
	);

	const onSubmit = async ( event: React.FormEvent ) => {
		event.preventDefault();
		setIsSaving( true );
		setSaveError( '' );

		try {
			await saveEntityRecord(
				'root',
				'site',
				{ maps_block_apple_token: token.trim() },
				{ throwOnError: true }
			);
			await connect( doc );
		} catch ( exception ) {
			setSaveError( ( exception as Error ).message );
		}

		setIsSaving( false );
	};

	return (
		<Placeholder
			icon={ icon }
			label={ __( 'Connect Apple Maps', 'maps-block-apple' ) }
			instructions={
				canConnect
					? __(
							'Paste a MapKit JS token from your Apple Developer account. You only need to do this once for the whole site.',
							'maps-block-apple'
						)
					: __(
							'Apple Maps is not connected to this site yet. Ask an administrator to connect it.',
							'maps-block-apple'
						)
			}
		>
			{ ( error || saveError ) && (
				<Notice status="error" isDismissible={ false }>
					{ saveError ||
						sprintf(
							/* translators: %s: reason Apple gave, e.g. "Unauthorized". */
							__(
								'Apple Maps did not accept the token (%s). Check that it is a MapKit JS token and that this site’s domain is allowed.',
								'maps-block-apple'
							),
							error ?? ''
						) }
				</Notice>
			) }
			{ canConnect && (
				<form
					className="maps-block-apple-connect"
					onSubmit={ onSubmit }
				>
					<TextControl
						label={ __( 'MapKit JS token', 'maps-block-apple' ) }
						hideLabelFromVision
						placeholder={ __(
							'MapKit JS token',
							'maps-block-apple'
						) }
						type="password"
						autoComplete="off"
						value={ token }
						onChange={ setToken }
					/>
					<Button
						variant="primary"
						type="submit"
						isBusy={ isSaving }
						disabled={ ! token.trim() || isSaving }
						accessibleWhenDisabled
						__next40pxDefaultSize
					>
						{ __( 'Connect', 'maps-block-apple' ) }
					</Button>
					<ExternalLink href={ TOKEN_URL }>
						{ __( 'Create a token', 'maps-block-apple' ) }
					</ExternalLink>
				</form>
			) }
		</Placeholder>
	);
}
