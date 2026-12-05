import {
  Building2,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  Heart,
  PhoneCall,
  Scale,
  Share2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { EmiCalculator } from '../components/EmiCalculator.tsx';
import { LeadForm } from '../components/LeadForm.tsx';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { PropertyMap } from '../components/PropertyMap.tsx';
import { formatCurrency, useApp } from '../context/AppContext.tsx';
import type { Property } from '../types/realestate.ts';

interface PropertyDetailsPageProps {
  slug: string;
}

export function PropertyDetailsPage({ slug }: PropertyDetailsPageProps) {
  const {
    navigate,
    properties,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    recentlyViewedIds,
    recordViewedProperty,
    settings,
  } = useApp();

  const [property, setProperty] = useState<Property | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setActiveImgIndex(0);

    fetch(`/api/properties/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Listing could not be found.');
        return (await res.json()) as { property: Property; similar: Property[] };
      })
      .then((data) => {
        if (cancelled) return;
        setProperty(data.property);
        setSimilar(data.similar);
        recordViewedProperty(data.property.id);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load listing.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, recordViewedProperty]);

  // Property-specific SEO metadata & JSON-LD
  useEffect(() => {
    if (!property) return;
    document.title = `${property.title} · ${property.city} | ${settings?.agencyName || 'Aurelia Estates'}`;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute(
        'content',
        `${property.title} in ${property.locality}, ${property.city}. ${property.category} (${property.status}) listed at ${formatCurrency(property.price, property.listingType)}.`
      );
    }
  }, [property, settings?.agencyName]);

  if (loading) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="h-6 w-64 bg-[#E6E2DA] animate-pulse" />
        <div className="h-[460px] bg-white border border-[#E6E2DA] animate-pulse" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#142B45]">Property Not Available</h1>
        <p className="text-sm text-[#252525]/70 mt-2">
          {error || 'This listing may have been archived or removed.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/properties')}
          className="mt-6 px-6 py-3 text-xs font-medium bg-[#142B45] text-white cursor-pointer"
        >
          Return to Portfolio
        </button>
      </div>
    );
  }

  const isSaved = wishlist.includes(property.id);
  const isComparing = compareIds.includes(property.id);
  const activeImage = property.images[activeImgIndex] || property.images[0];

  const recentProperties = recentlyViewedIds
    .filter((id) => id !== property.id)
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is Property => Boolean(p))
    .slice(0, 3);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `${property.title} – ${property.locality}, ${property.city}`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // ignore
    }
  };

  const whatsappUrl = `https://wa.me/${(settings?.whatsappNumber || '12125550184').replace(
    /[^\d]/g,
    ''
  )}?text=${encodeURIComponent(
    `Hello ${settings?.agencyName || 'Aurelia Estates'}, I would like to arrange a viewing for ${property.title} (${property.address}).`
  )}`;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: window.location.href,
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: property.currency,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.address,
      addressLocality: property.city,
    },
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#252525]/65 mb-6">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#142B45] cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button
          type="button"
          onClick={() => navigate('/properties')}
          className="hover:text-[#142B45] cursor-pointer"
        >
          Properties
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button
          type="button"
          onClick={() => navigate(`/properties?city=${encodeURIComponent(property.city)}`)}
          className="hover:text-[#142B45] cursor-pointer"
        >
          {property.city}
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#142B45] font-medium truncate max-w-[260px]">{property.title}</span>
      </nav>

      {/* Title, Status & Price Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E6E2DA]">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#252525]/70 mb-2">
            <span className="font-semibold text-[#142B45] uppercase tracking-wider">
              {property.status}
            </span>
            <span aria-hidden="true">·</span>
            <span>{property.category}</span>
            <span aria-hidden="true">·</span>
            <span>{property.possessionStatus}</span>
            {property.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#9A7A44] font-medium">Sample Portfolio Listing</span>
              </>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#142B45]">
            {property.title}
          </h1>
          <p className="text-sm sm:text-base text-[#252525]/75 mt-2">{property.address}</p>
        </div>

        <div className="flex flex-col lg:items-end gap-3">
          <p className="font-serif text-3xl sm:text-4xl text-[#142B45] tabular-nums">
            {formatCurrency(property.price, property.listingType)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(property.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#142B45] text-[#C5A46D] border-[#142B45]'
                  : 'bg-white text-[#142B45] border-[#D8D3C8] hover:border-[#142B45]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#C5A46D]' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                isComparing
                  ? 'bg-[#142B45] text-white border-[#142B45]'
                  : 'bg-white text-[#142B45] border-[#D8D3C8] hover:border-[#142B45]'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{isComparing ? 'In Compare' : 'Compare'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#142B45] border border-[#D8D3C8] hover:border-[#142B45] cursor-pointer"
            >
              {copiedShare ? <Check className="w-3.5 h-3.5 text-[#C5A46D]" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedShare ? 'Link Copied' : 'Share'}</span>
            </button>

            <a
              href={`/api/properties/${encodeURIComponent(property.slug)}/brochure`}
              download
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E]"
            >
              <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
              <span>Brochure</span>
            </a>
          </div>
        </div>
      </div>

      {/* Gallery & Thumbnails */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-9 aspect-[16/10] bg-[#142B45] overflow-hidden border border-[#E6E2DA]">
          {activeImage ? (
            <img
              src={activeImage}
              alt={`${property.title} view ${activeImgIndex + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white">
              <Building2 className="w-10 h-10 text-[#C5A46D]" />
            </div>
          )}
        </div>

        <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-3">
          {property.images.slice(0, 4).map((imgUrl, idx) => (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              onClick={() => setActiveImgIndex(idx)}
              className={`aspect-[4/3] overflow-hidden border-2 transition-all cursor-pointer ${
                activeImgIndex === idx
                  ? 'border-[#C5A46D]'
                  : 'border-[#E6E2DA] opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={imgUrl}
                alt={`${property.title} thumbnail ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Content + Sticky Enquiry Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10 items-start">
        <div className="lg:col-span-7 space-y-10">
          {/* Core Description */}
          <section className="bg-white border border-[#E6E2DA] p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-[#142B45]">Architectural Overview</h2>
            <p className="text-sm sm:text-base text-[#252525]/85 leading-relaxed mt-3">
              {property.description}
            </p>
          </section>

          {/* Complete Specifications Grid */}
          <section className="bg-white border border-[#E6E2DA] p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-[#142B45]">Property Specifications</h2>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-6 mt-5 pt-5 border-t border-[#ECE8DF] text-sm">
              <div>
                <dt className="text-xs text-[#252525]/60">Bedrooms</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5 tabular-nums">
                  {property.bedrooms > 0 ? property.bedrooms : 'Commercial Layout'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#252525]/60">Bathrooms</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5 tabular-nums">
                  {property.bathrooms}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#252525]/60">Balconies / Terraces</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5 tabular-nums">
                  {property.balconies}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#252525]/60">Parking Spaces</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5 tabular-nums">
                  {property.parking}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#252525]/60">Built-Up Area</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5 tabular-nums">
                  {property.builtUpAreaSqFt.toLocaleString('en-US')} sq ft
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#252525]/60">Carpet Area</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5 tabular-nums">
                  {property.carpetAreaSqFt.toLocaleString('en-US')} sq ft
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#252525]/60">Floor Details</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5">{property.floorDetails}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#252525]/60">Property Age</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5">{property.propertyAge}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#252525]/60">Furnishing</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5">{property.furnishing}</dd>
              </div>
            </dl>
          </section>

          {/* Amenities */}
          <section className="bg-white border border-[#E6E2DA] p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-[#142B45]">Available Amenities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
              {property.amenities.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#F8F7F4] border border-[#E6E2DA] text-sm text-[#142B45]"
                >
                  <Check className="w-4 h-4 text-[#C5A46D] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Floor Plan & Virtual Tour */}
          {(property.floorPlanSummary || property.virtualTourUrl) && (
            <section className="bg-white border border-[#E6E2DA] p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-2xl text-[#142B45]">Floor Plan & Spatial Tour</h2>
              {property.floorPlanSummary && (
                <p className="text-sm text-[#252525]/80 leading-relaxed">
                  {property.floorPlanSummary}
                </p>
              )}
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`/api/properties/${encodeURIComponent(property.slug)}/brochure`}
                  download
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E]"
                >
                  <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Download Full Specification Brochure</span>
                </a>
                {property.virtualTourUrl && (
                  <a
                    href={property.virtualTourUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#142B45] text-[#142B45] hover:bg-[#142B45]/5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Virtual Walkthrough</span>
                  </a>
                )}
              </div>
            </section>
          )}

          {/* Nearby Landmarks & Google Maps Location */}
          <section className="bg-white border border-[#E6E2DA] p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-[#142B45]">Neighborhood & Proximity</h2>
              <p className="text-sm text-[#252525]/70 mt-1">
                {property.locality}, {property.city}
              </p>
            </div>

            <PropertyMap
              center={{ lat: property.lat, lng: property.lng }}
              zoom={14}
              heightClass="h-[360px]"
              markers={[
                {
                  id: property.id,
                  title: property.title,
                  subtitle: property.address,
                  lat: property.lat,
                  lng: property.lng,
                },
              ]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 text-sm">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D] mb-2">
                  Schools & Universities
                </h3>
                <ul className="space-y-1.5 text-[#252525]/80">
                  {property.nearbyPlaces.schools.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D] mb-2">
                  Hospitals & Medical
                </h3>
                <ul className="space-y-1.5 text-[#252525]/80">
                  {property.nearbyPlaces.hospitals.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D] mb-2">
                  Markets & Dining
                </h3>
                <ul className="space-y-1.5 text-[#252525]/80">
                  {property.nearbyPlaces.markets.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D] mb-2">
                  Transport & Access
                </h3>
                <ul className="space-y-1.5 text-[#252525]/80">
                  {property.nearbyPlaces.transport.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Mortgage / EMI Calculator (Shown for Purchase Properties) */}
          {property.listingType === 'Buy' && (
            <EmiCalculator defaultPropertyPrice={property.price} />
          )}
        </div>

        {/* Sticky Sidebar: Agent Card + Schedule Site Visit / Enquiry Form */}
        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="bg-[#142B45] text-white p-6 border border-[#1E3B5E]">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C5A46D]">Listing Advisor</p>
            <h3 className="font-serif text-2xl text-white mt-1">{property.agentName}</h3>
            <p className="text-xs text-white/75 mt-0.5">{property.agentTitle}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={`tel:${settings?.phoneHref || property.agentPhone}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#C5A46D] text-[#142B45] hover:bg-[#d5b57e]"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{settings?.phoneDisplay || property.agentPhone}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-white/25 text-white hover:border-[#C5A46D]"
              >
                <span>WhatsApp Direct</span>
              </a>
            </div>
          </div>

          <LeadForm
            requestType="Site Visit"
            propertyId={property.id}
            propertyTitle={property.title}
            defaultIntent={property.listingType === 'Rent' ? 'Renting' : 'Buying'}
            heading="Schedule a Viewing or Enquire"
            subheading={`Request floor plans, disclosures, or a private tour of ${property.title}.`}
          />
        </aside>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E6E2DA]">
          <h2 className="font-serif text-3xl text-[#142B45] mb-8">Similar Properties</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {similar.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Properties */}
      {recentProperties.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#E6E2DA]">
          <h2 className="font-serif text-2xl text-[#142B45] mb-6">Recently Viewed</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentProperties.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
