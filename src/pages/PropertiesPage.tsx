import { ChevronRight, LayoutGrid, Map as MapIcon, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { PropertyMap } from '../components/PropertyMap.tsx';
import { useApp } from '../context/AppContext.tsx';
import { COMMON_AMENITIES, PROPERTY_CATEGORIES, type Property } from '../types/realestate.ts';

interface PropertiesPageProps {
  projectsOnly?: boolean;
}

export function PropertiesPage({ projectsOnly = false }: PropertiesPageProps) {
  const { navigate } = useApp();

  const initialParams = new URLSearchParams(window.location.search);
  const [q, setQ] = useState(initialParams.get('q') || '');
  const [city, setCity] = useState(initialParams.get('city') || '');
  const [locality, setLocality] = useState(initialParams.get('locality') || '');
  const [listingType, setListingType] = useState(initialParams.get('listingType') || 'All');
  const [category, setCategory] = useState(initialParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState(initialParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(initialParams.get('maxPrice') || '');
  const [bedrooms, setBedrooms] = useState(initialParams.get('bedrooms') || '0');
  const [bathrooms, setBathrooms] = useState(initialParams.get('bathrooms') || '0');
  const [minArea, setMinArea] = useState(initialParams.get('minArea') || '');
  const [furnishing, setFurnishing] = useState(initialParams.get('furnishing') || 'All');
  const [possessionStatus, setPossessionStatus] = useState(
    initialParams.get('possessionStatus') || 'All'
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(() => {
    const raw = initialParams.get('amenities');
    return raw ? raw.split(',').filter(Boolean) : [];
  });
  const [sort, setSort] = useState(initialParams.get('sort') || 'newest');
  const [featuredOnly, setFeaturedOnly] = useState(initialParams.get('featured') === 'true');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [results, setResults] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Sync URL query params when top nav clicks Buy vs Rent
  useEffect(() => {
    const onUrlChange = () => {
      const p = new URLSearchParams(window.location.search);
      setListingType(p.get('listingType') || 'All');
      setCity(p.get('city') || '');
      setCategory(p.get('category') || 'All');
      setFeaturedOnly(p.get('featured') === 'true');
    };
    window.addEventListener('popstate', onUrlChange);
    return () => window.removeEventListener('popstate', onUrlChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchFiltered = async () => {
      setLoading(true);
      setFetchError(null);
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (city.trim()) params.set('city', city.trim());
      if (locality.trim()) params.set('locality', locality.trim());
      if (listingType !== 'All') params.set('listingType', listingType);
      if (category !== 'All') params.set('category', category);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (Number(bedrooms) > 0) params.set('bedrooms', bedrooms);
      if (Number(bathrooms) > 0) params.set('bathrooms', bathrooms);
      if (minArea) params.set('minArea', minArea);
      if (furnishing !== 'All') params.set('furnishing', furnishing);
      if (possessionStatus !== 'All') params.set('possessionStatus', possessionStatus);
      if (selectedAmenities.length > 0) params.set('amenities', selectedAmenities.join(','));
      if (featuredOnly) params.set('featured', 'true');
      if (projectsOnly) params.set('isProject', 'true');
      if (sort) params.set('sort', sort);

      try {
        const res = await fetch(`/api/properties?${params.toString()}`);
        if (!res.ok) throw new Error('Unable to retrieve property results.');
        const data = (await res.json()) as { properties: Property[] };
        if (!cancelled) setResults(data.properties);
      } catch (err) {
        if (!cancelled) {
          setFetchError(err instanceof Error ? err.message : 'Search request failed.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      void fetchFiltered();
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    q,
    city,
    locality,
    listingType,
    category,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    minArea,
    furnishing,
    possessionStatus,
    selectedAmenities,
    featuredOnly,
    projectsOnly,
    sort,
  ]);

  const resetFilters = () => {
    setQ('');
    setCity('');
    setLocality('');
    setListingType('All');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('0');
    setBathrooms('0');
    setMinArea('');
    setFurnishing('All');
    setPossessionStatus('All');
    setSelectedAmenities([]);
    setFeaturedOnly(false);
    setSort('newest');
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const mapCenter =
    results.length > 0
      ? { lat: results[0].lat, lng: results[0].lng }
      : { lat: 40.7581, lng: -73.9616 };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#252525]/65 mb-6">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#142B45] cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#142B45] font-medium">
          {projectsOnly ? 'Residential & Commercial Projects' : 'Property Portfolio'}
        </span>
      </nav>

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E6E2DA]">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
            {projectsOnly ? 'Curated Developments' : 'Live Search & Filtering'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
            {projectsOnly
              ? 'Residential & Commercial Projects'
              : listingType === 'Buy'
                ? 'Properties for Sale'
                : listingType === 'Rent'
                  ? 'Properties for Lease'
                  : 'All Available Properties'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-white border border-[#D8D3C8] text-[#142B45] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
          </button>

          <select
            aria-label="Sort properties"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3.5 py-2.5 text-xs font-medium bg-white border border-[#D8D3C8] text-[#142B45] focus:outline-none focus:border-[#142B45]"
          >
            <option value="newest">Sort: Newest Listed</option>
            <option value="price_asc">Sort: Price Low to High</option>
            <option value="price_desc">Sort: Price High to Low</option>
            <option value="area_desc">Sort: Largest Area</option>
          </select>

          <div className="flex border border-[#D8D3C8] bg-white">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#142B45] text-white' : 'text-[#252525]/75'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium cursor-pointer ${
                viewMode === 'map' ? 'bg-[#142B45] text-white' : 'text-[#252525]/75'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Sidebar Filters + Property Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
        <aside
          className={`lg:col-span-3 bg-white border border-[#E6E2DA] p-6 space-y-5 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#ECE8DF]">
            <h2 className="font-serif text-lg text-[#142B45]">Refine Search</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs text-[#142B45] hover:text-[#C5A46D] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <div>
            <label htmlFor="f-q" className="block text-xs font-medium text-[#252525] mb-1">
              Keyword
            </label>
            <input
              id="f-q"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Villa, penthouse, Madison..."
              className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#252525] mb-1.5">Intent</span>
            <div className="grid grid-cols-3 gap-1 bg-[#F8F7F4] p-1 border border-[#E6E2DA]">
              {(['All', 'Buy', 'Rent'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setListingType(mode)}
                  className={`py-1.5 text-xs font-medium cursor-pointer ${
                    listingType === mode ? 'bg-[#142B45] text-white' : 'text-[#252525]/75'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="f-city" className="block text-xs font-medium text-[#252525] mb-1">
                City
              </label>
              <input
                id="f-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Any city"
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
              />
            </div>
            <div>
              <label htmlFor="f-loc" className="block text-xs font-medium text-[#252525] mb-1">
                Locality
              </label>
              <input
                id="f-loc"
                type="text"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="Any area"
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="f-cat" className="block text-xs font-medium text-[#252525] mb-1">
              Category
            </label>
            <select
              id="f-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
            >
              <option value="All">All Categories</option>
              {PROPERTY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="f-minp" className="block text-xs font-medium text-[#252525] mb-1">
                Min Budget ($)
              </label>
              <input
                id="f-minp"
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums focus:outline-none focus:border-[#142B45]"
              />
            </div>
            <div>
              <label htmlFor="f-maxp" className="block text-xs font-medium text-[#252525] mb-1">
                Max Budget ($)
              </label>
              <input
                id="f-maxp"
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Any"
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums focus:outline-none focus:border-[#142B45]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="f-beds" className="block text-xs font-medium text-[#252525] mb-1">
                Bedrooms
              </label>
              <select
                id="f-beds"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              >
                <option value="0">Any</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="5">5+</option>
              </select>
            </div>
            <div>
              <label htmlFor="f-baths" className="block text-xs font-medium text-[#252525] mb-1">
                Bathrooms
              </label>
              <select
                id="f-baths"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              >
                <option value="0">Any</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="f-area" className="block text-xs font-medium text-[#252525] mb-1">
              Minimum Size (Sq Ft)
            </label>
            <input
              id="f-area"
              type="number"
              value={minArea}
              onChange={(e) => setMinArea(e.target.value)}
              placeholder="e.g. 2500"
              className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums focus:outline-none focus:border-[#142B45]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label htmlFor="f-furn" className="block text-xs font-medium text-[#252525] mb-1">
                Furnishing
              </label>
              <select
                id="f-furn"
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              >
                <option value="All">All Furnishing Levels</option>
                <option value="Furnished">Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-poss" className="block text-xs font-medium text-[#252525] mb-1">
                Possession Status
              </label>
              <select
                id="f-poss"
                value={possessionStatus}
                onChange={(e) => setPossessionStatus(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              >
                <option value="All">Any Readiness</option>
                <option value="Ready to Move">Ready to Move</option>
                <option value="Under Construction">Under Construction</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-[#ECE8DF]">
            <span className="block text-xs font-medium text-[#252525] mb-2">Amenities</span>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {COMMON_AMENITIES.map((amenity) => (
                <label
                  key={amenity}
                  className="flex items-center gap-2 text-xs text-[#252525]/80 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                    className="accent-[#142B45]"
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Results Panel */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex items-center justify-between text-xs text-[#252525]/70">
            <span className="tabular-nums">
              Showing <strong className="text-[#142B45]">{results.length}</strong>{' '}
              {results.length === 1 ? 'property' : 'properties'}
            </span>
          </div>

          {fetchError && (
            <div className="p-4 bg-red-50 border border-red-200 text-sm text-red-800">
              {fetchError}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-[430px] bg-white border border-[#E6E2DA] animate-pulse" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="bg-white border border-[#E6E2DA] p-12 text-center">
              <h3 className="font-serif text-2xl text-[#142B45]">
                No properties match your active criteria
              </h3>
              <p className="text-sm text-[#252525]/70 mt-2 max-w-md mx-auto">
                Adjust budget limits, location keywords, or bedroom filters to view additional
                listings.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 px-5 py-2.5 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : viewMode === 'map' ? (
            <div className="space-y-6">
              <PropertyMap
                center={mapCenter}
                zoom={4}
                heightClass="h-[520px]"
                markers={results.map((p) => ({
                  id: p.id,
                  title: p.title,
                  subtitle: `${p.locality}, ${p.city} · $${p.price.toLocaleString('en-US')}`,
                  lat: p.lat,
                  lng: p.lng,
                  onSelect: () => navigate(`/properties/${p.slug}`),
                }))}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {results.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
