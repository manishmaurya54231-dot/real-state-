import { ArrowRight, MapPin, Search } from 'lucide-react';
import React, { useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { useApp } from '../context/AppContext.tsx';
import { PROPERTY_CATEGORIES } from '../types/realestate.ts';

const HERO_IMAGE = '/src/assets/images/hero_luxury_estate_1796461390258.jpg';

const FEATURED_MARKETS = [
  {
    city: 'New York',
    descriptor: 'Midtown East, Upper East Side & Madison Corridor',
    image: '/src/assets/images/property_penthouse_interior_1796461390554.jpg',
  },
  {
    city: 'Los Angeles',
    descriptor: 'Malibu Bluffs & Coastal Architectural Estates',
    image: '/src/assets/images/hero_luxury_estate_1796461390258.jpg',
  },
  {
    city: 'Miami',
    descriptor: 'Coconut Grove Waterfront & Private Villas',
    image: '/src/assets/images/property_coastal_villa_1796461391293.jpg',
  },
  {
    city: 'Boston',
    descriptor: 'Back Bay Class-A Commercial & Townhouses',
    image: '/src/assets/images/property_commercial_tower_1796461391021.jpg',
  },
];

export function HomePage() {
  const { navigate, properties, testimonials, settings, loading } = useApp();

  const [searchCity, setSearchCity] = useState('');
  const [searchType, setSearchType] = useState<'All' | 'Buy' | 'Rent'>('Buy');
  const [searchCategory, setSearchCategory] = useState('All');
  const [searchBudget, setSearchBudget] = useState('');
  const [searchBeds, setSearchBeds] = useState('0');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchType !== 'All') params.set('listingType', searchType);
    if (searchCity.trim()) params.set('city', searchCity.trim());
    if (searchCategory !== 'All') params.set('category', searchCategory);
    if (searchBudget) params.set('maxPrice', searchBudget);
    if (Number(searchBeds) > 0) params.set('bedrooms', searchBeds);
    const qs = params.toString();
    navigate(qs ? `/properties?${qs}` : '/properties');
  };

  const featuredProperties = properties.filter((p) => p.featured).slice(0, 3);
  const newListings = properties.filter((p) => p.isNewListing).slice(0, 3);
  const projectListings = properties.filter((p) => p.isProject).slice(0, 3);

  return (
    <div>
      {/* 1. Hero Section with Luxury Photography & Integrated Search */}
      <section className="relative min-h-[640px] lg:min-h-[700px] flex items-end bg-[#142B45] overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Modern limestone luxury residence at twilight with reflection pool"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#142B45]/95 via-[#142B45]/55 to-[#142B45]/35"
        />

        <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 lg:pb-16">
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#C5A46D] mb-4">
              {settings?.agencyName || 'Aurelia Estates'} · Private Brokerage
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-medium text-white leading-[1.12] tracking-tight">
              {settings?.heroHeadline || 'Find a Place Where Your Future Begins.'}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed">
              {settings?.heroSubheadline ||
                'An independent real estate advisory curating architectural residences, private coastal estates, and institutional commercial assets.'}
            </p>
          </div>

          {/* Advanced Property Search Interface */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 bg-white border border-[#E6E2DA] p-4 sm:p-5 shadow-xl"
          >
            <div className="flex flex-wrap items-center gap-2 pb-4 mb-4 border-b border-[#ECE8DF]">
              {(['Buy', 'Rent', 'All'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSearchType(tab)}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    searchType === tab
                      ? 'bg-[#142B45] text-white'
                      : 'bg-[#F8F7F4] text-[#252525]/80 hover:text-[#142B45]'
                  }`}
                >
                  {tab === 'All' ? 'All Listings' : tab}
                </button>
              ))}
              <span className="ml-auto text-xs text-[#252525]/60 hidden md:inline">
                Search across residential, luxury & commercial mandates
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-location"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#252525]/60 mb-1"
                >
                  Location / City
                </label>
                <input
                  id="hero-location"
                  type="text"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  placeholder="New York, Malibu, Miami..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
                />
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-category"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#252525]/60 mb-1"
                >
                  Property Type
                </label>
                <select
                  id="hero-category"
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
                >
                  <option value="All">All Property Types</option>
                  {PROPERTY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="hero-budget"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#252525]/60 mb-1"
                >
                  Max Budget
                </label>
                <select
                  id="hero-budget"
                  value={searchBudget}
                  onChange={(e) => setSearchBudget(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
                >
                  <option value="">Any Budget</option>
                  {searchType === 'Rent' ? (
                    <>
                      <option value="15000">Up to $15,000 / mo</option>
                      <option value="25000">Up to $25,000 / mo</option>
                      <option value="50000">Up to $50,000 / mo</option>
                    </>
                  ) : (
                    <>
                      <option value="3000000">Up to $3,000,000</option>
                      <option value="5000000">Up to $5,000,000</option>
                      <option value="7500000">Up to $7,500,000</option>
                      <option value="10000000">Up to $10,000,000</option>
                    </>
                  )}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="hero-beds"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#252525]/60 mb-1"
                >
                  Bedrooms
                </label>
                <select
                  id="hero-beds"
                  value={searchBeds}
                  onChange={(e) => setSearchBeds(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
                >
                  <option value="0">Any</option>
                  <option value="2">2+ Bedrooms</option>
                  <option value="3">3+ Bedrooms</option>
                  <option value="4">4+ Bedrooms</option>
                  <option value="5">5+ Bedrooms</option>
                </select>
              </div>

              <div className="lg:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#C5A46D]" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Honest Demo Inventory Notice */}
      <div className="bg-[#EFECE4] border-b border-[#E2DDD2] py-2.5 px-4">
        <p className="max-w-[1320px] mx-auto text-xs text-[#142B45]/85 text-center">
          {settings?.demoNotice ||
            'Sample Portfolio Notice: Listings shown are clearly labeled demo records ready to be replaced with your live agency inventory in the Admin Portal.'}
        </p>
      </div>

      {/* 2. Featured Properties Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E2DA]">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
                Curated Selection
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
                Featured Properties
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/properties?featured=true')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#142B45] hover:text-[#C5A46D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Full Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-10">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-[440px] bg-white border border-[#E6E2DA] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-10">
              {featuredProperties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Newly Listed Properties */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#E6E2DA]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#ECE8DF]">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
                Recent Releases
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
                Newly Listed Properties
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/properties?sort=newest')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#142B45] hover:text-[#C5A46D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All New Listings</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-10">
            {newListings.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Premium Residential & Commercial Projects */}
      <section className="py-16 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E2DA]">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
                Developments & Commercial
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
                Residential & Commercial Projects
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#142B45] hover:text-[#C5A46D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 mt-10 items-stretch">
            {projectListings.map((project, idx) => (
              <div
                key={project.id}
                onClick={() => navigate(`/properties/${project.slug}`)}
                className={`${
                  idx === 0 ? 'lg:col-span-6' : 'lg:col-span-3'
                } bg-white border border-[#E6E2DA] hover:border-[#C5A46D] transition-colors flex flex-col justify-between cursor-pointer group`}
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#142B45]">
                    <img
                      src={project.images[0]}
                      alt={project.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs text-[#252525]/65">
                      {project.category} · {project.possessionStatus}
                    </p>
                    <h3 className="font-serif text-2xl text-[#142B45] mt-1.5 group-hover:text-[#C5A46D] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#252525]/75 mt-2 line-clamp-2">
                      {project.description}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-3 border-t border-[#ECE8DF] flex items-center justify-between text-xs font-medium text-[#142B45]">
                  <span>
                    {project.locality}, {project.city}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#C5A46D]">
                    Inspect Project <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us & Our Services */}
      <section className="py-16 lg:py-24 bg-[#142B45] text-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
                Why Clients Work With Us
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-white leading-tight">
                Disciplined representation from valuation to closing.
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Whether acquiring a primary residence, leasing flagship commercial floors, or
                positioning an estate for sale, our advisory replaces guesswork with verified
                comparables and senior-led execution.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="px-5 py-3 text-xs font-medium bg-[#C5A46D] text-[#142B45] hover:bg-[#d5b57e] transition-colors cursor-pointer"
                >
                  Explore Advisory Services
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="px-5 py-3 text-xs font-medium border border-white/25 text-white hover:border-[#C5A46D] transition-colors cursor-pointer"
                >
                  About Our Practice
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                {
                  num: '01.',
                  title: 'Buyer & Tenant Representation',
                  body: 'Private access to vetted residential and commercial listings with transparent comparative pricing analysis.',
                },
                {
                  num: '02.',
                  title: 'Exclusive Seller Mandates',
                  body: 'Architectural presentation, pre-qualified private tours, and structured negotiation to protect asset value.',
                },
                {
                  num: '03.',
                  title: 'Commercial & Retail Leasing',
                  body: 'Class-A office and street-level retail advisory covering lease terms, build-out allowances, and tenant mix.',
                },
                {
                  num: '04.',
                  title: 'Valuation & Documentation',
                  body: 'Coordinated title diligence, mortgage structuring, and closing documentation oversight.',
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="p-6 border border-white/15 bg-white/[0.03]"
                >
                  <span className="font-serif text-lg text-[#C5A46D]">{item.num}</span>
                  <h3 className="font-serif text-xl text-white mt-2">{item.title}</h3>
                  <p className="text-sm text-white/70 mt-2 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Configurable & Portfolio-Derived Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-14 pt-10 border-t border-white/15">
            {(settings?.customStats || []).map((stat) => (
              <div key={stat.label}>
                <p className="font-serif text-3xl sm:text-4xl text-[#C5A46D] tabular-nums">
                  {stat.value}
                </p>
                <p className="text-sm font-medium text-white mt-1">{stat.label}</p>
                <p className="text-xs text-white/60 mt-0.5">{stat.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Locations */}
      <section className="py-16 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pb-8 border-b border-[#E6E2DA]">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
              Key Corridors
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
              Featured Locations
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {FEATURED_MARKETS.map((loc) => (
              <button
                key={loc.city}
                type="button"
                onClick={() => navigate(`/properties?city=${encodeURIComponent(loc.city)}`)}
                className="group relative aspect-[4/3] overflow-hidden bg-[#142B45] text-left cursor-pointer"
              >
                <img
                  src={loc.image}
                  alt={loc.city}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <div className="flex items-center gap-1.5 text-xs text-[#C5A46D] mb-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Explore Market</span>
                  </div>
                  <h3 className="font-serif text-2xl font-medium">{loc.city}</h3>
                  <p className="text-xs text-white/75 mt-1">{loc.descriptor}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Client Testimonials */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#E6E2DA]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pb-8 border-b border-[#ECE8DF]">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
              Client Perspectives
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
              Trusted Advisory Outcomes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-10">
            {testimonials.slice(0, 3).map((item) => (
              <blockquote
                key={item.id}
                className="p-7 bg-[#F8F7F4] border border-[#E6E2DA] flex flex-col justify-between"
              >
                <p className="text-sm text-[#252525]/85 leading-relaxed">“{item.quote}”</p>
                <footer className="mt-6 pt-4 border-t border-[#E6E2DA]">
                  <p className="font-serif text-base text-[#142B45] font-medium">
                    {item.clientName}
                  </p>
                  <p className="text-xs text-[#252525]/65 mt-0.5">
                    {item.transactionType} · {item.roleOrLocation}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Closing Call-to-Action */}
      <section className="py-16 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[#E6E2DA] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
                Private Consultation
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
                Planning to acquire, lease, or list a significant property?
              </h2>
              <p className="text-sm sm:text-base text-[#252525]/75 mt-3 max-w-2xl leading-relaxed">
                Arrange a confidential discussion with our advisory team or submit your property
                for an editorial market valuation.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="px-6 py-3.5 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] transition-colors whitespace-nowrap cursor-pointer"
              >
                Book Consultation
              </button>
              <button
                type="button"
                onClick={() => navigate('/sell')}
                className="px-6 py-3.5 text-xs font-medium border border-[#142B45] text-[#142B45] hover:bg-[#142B45]/5 transition-colors whitespace-nowrap cursor-pointer"
              >
                List Your Property
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
