import { useEffect, useRef, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { cn } from '@/lib/utils';
import Close from './icons/close.svg?react';
import Search from './icons/search.svg?react';

type OsmGeocodingResult = {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  boundingbox: string[];
  display_name: string;
  lat: string;
  lon: string;
  class: string;
  type: string;
  importance: number;
  icon?: string;
};

type OsmGeocodingProps = {
  placeholder?: string;
  debounceMs?: number;
  callback: (result: OsmGeocodingResult) => void;
  acceptLanguage?: string;
  viewbox?: string;
  loading?: boolean;
};

const dropdownClassName =
  'relative z-1 -mt-hairline rounded-b-card-flat border-2 border-t border-outline bg-card';

function OsmGeocoding({
  placeholder = 'Search for an address',
  debounceMs = 800,
  callback,
  acceptLanguage = 'en',
  viewbox = '',
  loading = false,
}: OsmGeocodingProps) {
  const [searchValue, setSearchValue] = useState('');
  const [results, setResults] = useState<OsmGeocodingResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [showLoader, setShowLoader] = useState(loading);
  const [queryLocationService, setQueryLocationService] = useState(false);
  const mainContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!mainContainerRef.current?.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowResults(false);
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keyup', onKeyUp);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const getGeocoding = (address = '') => {
    if (address.length === 0) {
      return;
    }

    setShowLoader(true);

    let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&accept-language=${acceptLanguage}`;

    if (viewbox.length) {
      url = `${url}&viewbox=${viewbox}&bounded=1`;
    }

    fetch(url, {
      headers: new Headers({
        'User-Agent': 'onearmy.earth Community Platform (https://platform.onearmy.earth)',
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        setResults(data);
        setShowResults(true);
      })
      .catch(null)
      .finally(() => setShowLoader(false));
  };

  const showResultsListing = !!results.length && showResults && !showLoader;
  const showNoResults = !results.length && showResults && !showLoader && !!searchValue;

  const debouncedGeocoding = useDebouncedCallback(
    (search: string) => getGeocoding(search),
    debounceMs,
  );

  useEffect(() => {
    if (queryLocationService) {
      debouncedGeocoding(searchValue);
    }
  }, [searchValue, queryLocationService, debouncedGeocoding]);

  const selectResult = (result: OsmGeocodingResult) => {
    setShowResults(false);
    setQueryLocationService(false);
    setSearchValue(result.display_name);
    callback(result);
  };

  return (
    <div
      data-slot="osm-geocoding"
      data-cy="osm-geocoding"
      ref={mainContainerRef}
      className="w-full font-heading"
    >
      <div className="relative flex w-full items-center">
        <input
          autoComplete="off"
          name="geocoding"
          id="geocoding"
          type="search"
          data-cy="osm-geocoding-input"
          placeholder={placeholder}
          value={searchValue}
          onChange={(event) => {
            setQueryLocationService(true);
            setSearchValue(event.target.value);
          }}
          className={cn(
            'flex h-8.75 w-full appearance-none rounded-card-flat [&::-webkit-search-cancel-button]:appearance-none border-2 border-outline bg-card pr-11 pl-2 font-heading text-sm outline-none focus:border-blue',
            (showResultsListing || showLoader || showNoResults) && 'rounded-b-none',
          )}
        />
        <div className="absolute right-2 flex items-center gap-1">
          {searchValue && (
            <button
              type="button"
              aria-label="Clear"
              className="flex cursor-pointer"
              onClick={() => {
                setSearchValue('');
                setQueryLocationService(false);
              }}
            >
              <Close className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label="Search"
            className="flex cursor-pointer"
            onClick={() => setQueryLocationService(true)}
          >
            <Search className="size-4" />
          </button>
        </div>
      </div>
      {showLoader && (
        <div className={cn(dropdownClassName, 'px-2 py-1 leading-normal')}>
          <span className="text-xs">Fetching results from Open Street Map</span>
        </div>
      )}
      {showNoResults && (
        <div
          role="status"
          data-cy="osm-geocoding-no-results"
          className={cn(dropdownClassName, 'px-2 py-1 leading-normal')}
        >
          <span className="text-xs">No results. Try a shorter address.</span>
        </div>
      )}
      {showResultsListing && (
        <ul data-cy="osm-geocoding-results" className={cn(dropdownClassName, 'list-none p-0')}>
          {results.map((result) => (
            <li key={result.place_id}>
              <button
                type="button"
                className="w-full cursor-pointer px-2 py-1 text-left leading-normal hover:bg-softblue"
                onClick={() => selectResult(result)}
              >
                {result.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export type { OsmGeocodingResult };
export { OsmGeocoding };
