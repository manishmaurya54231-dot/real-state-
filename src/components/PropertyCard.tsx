import { ArrowUpRight, Building2, Heart, Scale } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency, useApp } from '../context/AppContext.tsx';
import type { Property } from '../types/realestate.ts';

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { navigate, wishlist, toggleWishlist, compareIds, toggleCompare } = useApp();
  const [imgError, setImgError] = useState(false);

  const isSaved = wishlist.includes(property.id);
  const isComparing = compareIds.includes(property.id);

  const primaryImage = property.images[0] || '';

  return (
    <article className="group bg-white border border-[#E6E2DA] flex flex-col justify-between transition-colors duration-150 hover:border-[#C5A46D]">
      <div>
        {/* Image Frame with Fallback Container */}
        <div
          onClick={() => navigate(`/properties/${property.slug}`)}
          className="relative aspect-[4/3] overflow-hidden bg-[#142B45] cursor-pointer"
        >
          {primaryImage && !imgError ? (
            <img
              src={primaryImage}
              alt={`${property.title} in ${property.locality}, ${property.city}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#142B45] to-[#1E3F63] text-white">
              <Building2 className="w-8 h-8 text-[#C5A46D] mb-2" />
              <p className="font-serif text-base">{property.title}</p>
              <p className="text-xs text-white/70 mt-1">{property.city}</p>
            </div>
          )}

          {/* Subtle gradient scrim at bottom for contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent pointer-events-none"
          />

          {/* Top Action Controls: Wishlist & Featured Architectural Marker */}
          <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
            {property.featured ? (
              <span className="bg-[#142B45]/95 text-[#C5A46D] px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase whitespace-nowrap">
                Featured
              </span>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(property.id);
              }}
              aria-label={isSaved ? `Remove ${property.title} from wishlist` : `Save ${property.title} to wishlist`}
              aria-pressed={isSaved}
              className={`w-10 h-10 flex items-center justify-center border transition-colors duration-150 cursor-pointer ${
                isSaved
                  ? 'bg-[#142B45] border-[#142B45] text-[#C5A46D]'
                  : 'bg-white/90 border-[#E6E2DA] text-[#252525] hover:bg-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#C5A46D]' : ''}`} />
            </button>
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
            <span className="font-serif text-lg sm:text-xl font-medium tabular-nums tracking-tight">
              {formatCurrency(property.price, property.listingType)}
            </span>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-5 sm:p-6">
          {/* Unboxed Editorial Metadata Line (Zero-Pill Discipline) */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#252525]/65 mb-2">
            <span className="font-medium text-[#142B45]">{property.status}</span>
            <span aria-hidden="true">·</span>
            <span>{property.category}</span>
            {property.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span>Sample Listing</span>
              </>
            )}
          </div>

          <h3
            onClick={() => navigate(`/properties/${property.slug}`)}
            className="font-serif text-xl font-medium text-[#142B45] leading-snug cursor-pointer hover:text-[#C5A46D] transition-colors"
          >
            {property.title}
          </h3>

          <p className="text-sm text-[#252525]/70 mt-1.5 truncate">
            {property.locality}, {property.city} · {property.address}
          </p>

          {/* Architectural Specs Grid */}
          <dl className="grid grid-cols-3 gap-3 pt-4 mt-4 border-t border-[#ECE8DF] text-xs">
            <div>
              <dt className="text-[#252525]/55">Layout</dt>
              <dd className="mt-0.5 font-medium text-[#142B45] tabular-nums">
                {property.bedrooms > 0 ? `${property.bedrooms} Bed · ${property.bathrooms} Bath` : `${property.bathrooms} Bath`}
              </dd>
            </div>
            <div>
              <dt className="text-[#252525]/55">Built-Up</dt>
              <dd className="mt-0.5 font-medium text-[#142B45] tabular-nums">
                {property.builtUpAreaSqFt.toLocaleString('en-US')} sq ft
              </dd>
            </div>
            <div>
              <dt className="text-[#252525]/55">Carpet</dt>
              <dd className="mt-0.5 font-medium text-[#142B45] tabular-nums">
                {property.carpetAreaSqFt.toLocaleString('en-US')} sq ft
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Footer Action Bar */}
      <div className="px-5 sm:px-6 pb-5 pt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(`/properties/${property.slug}`)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>View Details</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => toggleCompare(property.id)}
          aria-pressed={isComparing}
          className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isComparing
              ? 'border-[#142B45] bg-[#142B45]/5 text-[#142B45]'
              : 'border-[#E6E2DA] text-[#252525]/75 hover:border-[#142B45] hover:text-[#142B45]'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>{isComparing ? 'Comparing' : 'Compare'}</span>
        </button>
      </div>
    </article>
  );
}
