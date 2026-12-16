import { SearchControl, Spinner } from '@wordpress/components';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type {
	CoordinateRegion,
	MapKit,
	Place,
	SearchAutocompleteResult,
} from 'apple-mapkit';

interface PlaceSearchProps {
	mapkit: MapKit;
	// Results near this region rank first.
	region?: CoordinateRegion;
	onSelect: ( place: Place ) => void;
}

/**
 * Search field that suggests Apple Maps places and addresses while typing.
 *
 * @param props          Component props.
 * @param props.mapkit   MapKit.
 * @param props.region   Region to prefer results from.
 * @param props.onSelect Called with the place the editor picked.
 */
export function PlaceSearch( { mapkit, region, onSelect }: PlaceSearchProps ) {
	const [ query, setQuery ] = useState( '' );
	const [ results, setResults ] = useState< SearchAutocompleteResult[] >(
		[]
	);
	const [ active, setActive ] = useState( 0 );
	const [ isBusy, setIsBusy ] = useState( false );
	const search = useMemo(
		() => new mapkit.Search( { includeQueries: false, region } ),
		[ mapkit, region ]
	);

	// Suggest once typing pauses, and ignore answers to an older query.
	useEffect( () => {
		if ( ! query.trim() ) {
			setResults( [] );
			return;
		}

		let isCurrent = true;
		const timeout = setTimeout( async () => {
			try {
				const response = await search.autocomplete( query );

				if ( isCurrent ) {
					setResults( response.results.slice( 0, 6 ) );
					setActive( 0 );
				}
			} catch {
				// Keep the previous suggestions.
			}
		}, 200 );

		return () => {
			isCurrent = false;
			clearTimeout( timeout );
		};
	}, [ query, search ] );

	const select = async ( result?: SearchAutocompleteResult ) => {
		if ( ! result || isBusy ) {
			return;
		}

		setIsBusy( true );

		try {
			const { places } = await search.search( result );

			if ( places[ 0 ] ) {
				onSelect( places[ 0 ] );
			}
		} finally {
			setIsBusy( false );
		}
	};

	const onKeyDown = ( event: React.KeyboardEvent ) => {
		if ( event.key === 'ArrowDown' || event.key === 'ArrowUp' ) {
			event.preventDefault();
			const step = event.key === 'ArrowDown' ? 1 : -1;
			setActive(
				( active + step + results.length ) % ( results.length || 1 )
			);
		} else if ( event.key === 'Enter' ) {
			event.preventDefault();
			select( results[ active ] );
		}
	};

	return (
		<div className="maps-block-apple-search">
			<SearchControl
				label={ __(
					'Search for a place or address',
					'maps-block-apple'
				) }
				placeholder={ __(
					'Search for a place or address',
					'maps-block-apple'
				) }
				value={ query }
				onChange={ setQuery }
				onKeyDown={ onKeyDown }
				role="combobox"
				aria-expanded={ results.length > 0 }
				aria-controls="maps-block-apple-search-results"
				aria-autocomplete="list"
				aria-activedescendant={
					results.length
						? `maps-block-apple-search-result-${ active }`
						: undefined
				}
				autoComplete="off"
			/>
			{ results.length > 0 && (
				<ul
					id="maps-block-apple-search-results"
					className="maps-block-apple-search__results"
					role="listbox"
					aria-label={ __( 'Places', 'maps-block-apple' ) }
					aria-busy={ isBusy }
				>
					{ results.map( ( result, index ) => (
						// Options are operated from the search field; the pointer is the only other way in.
						// eslint-disable-next-line jsx-a11y/click-events-have-key-events
						<li
							key={ result.displayLines.join() }
							id={ `maps-block-apple-search-result-${ index }` }
							className="maps-block-apple-search__result"
							role="option"
							aria-selected={ index === active }
							onMouseEnter={ () => setActive( index ) }
							onClick={ () => select( result ) }
						>
							<span>{ result.displayLines[ 0 ] }</span>
							<span>
								{ result.displayLines.slice( 1 ).join( ', ' ) }
							</span>
							{ isBusy && index === active && <Spinner /> }
						</li>
					) ) }
				</ul>
			) }
		</div>
	);
}
