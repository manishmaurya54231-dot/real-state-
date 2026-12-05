import { ChevronRight, Trash2 } from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { formatCurrency, useApp } from '../context/AppContext.tsx';
import type { Property } from '../types/realestate.ts';

export function SavedComparePage() {
  const {
    navigate,
    properties,
    wishlist,
    compareIds,
    toggleCompare,
    clearCompare,
    recentlyViewedIds,
    trackedInquiries,
  } = useApp();

  const savedProperties = wishlist
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is Property => Boolean(p));

  const compareProperties = compareIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is Property => Boolean(p));

  const recentProperties = recentlyViewedIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is Property => Boolean(p));

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#252525]/65">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#142B45] cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#142B45] font-medium">Saved, Compare & Inquiry History</span>
      </nav>

      {/* Side-by-Side Comparison Matrix */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E6E2DA]">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
              Side-by-Side Evaluation
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
              Compare Properties ({compareProperties.length}/3)
            </h1>
          </div>
          {compareProperties.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#D8D3C8] bg-white text-[#142B45] hover:border-[#142B45] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Comparison</span>
            </button>
          )}
        </div>

        {compareProperties.length === 0 ? (
          <div className="bg-white border border-[#E6E2DA] p-8 text-center">
            <p className="text-sm text-[#252525]/75">
              Select “Compare” on up to three property cards to review pricing, square footage, and
              specifications side by side.
            </p>
            <button
              type="button"
              onClick={() => navigate('/properties')}
              className="mt-4 px-5 py-2.5 text-xs font-medium bg-[#142B45] text-white cursor-pointer"
            >
              Browse Portfolio
            </button>
          </div>
        ) : (
          <div className="bg-white border border-[#E6E2DA] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E6E2DA] bg-[#F8F7F4]">
                  <th className="p-4 text-xs font-semibold uppercase tracking-wider text-[#252525]/60 w-44">
                    Attribute
                  </th>
                  {compareProperties.map((prop) => (
                    <th key={prop.id} className="p-4 min-w-[220px]">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/properties/${prop.slug}`)}
                          className="font-serif text-lg text-[#142B45] text-left hover:text-[#C5A46D] cursor-pointer"
                        >
                          {prop.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(prop.id)}
                          aria-label={`Remove ${prop.title} from compare`}
                          className="text-xs text-[#252525]/55 hover:text-red-700 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DF]">
                <tr>
                  <td className="p-4 text-xs font-medium text-[#252525]/65">Price</td>
                  {compareProperties.map((p) => (
                    <td key={p.id} className="p-4 font-semibold text-[#142B45] tabular-nums">
                      {formatCurrency(p.price, p.listingType)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-[#252525]/65">Location</td>
                  {compareProperties.map((p) => (
                    <td key={p.id} className="p-4">
                      {p.locality}, {p.city}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-[#252525]/65">Category & Status</td>
                  {compareProperties.map((p) => (
                    <td key={p.id} className="p-4">
                      {p.category} · {p.status}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-[#252525]/65">Bedrooms / Baths</td>
                  {compareProperties.map((p) => (
                    <td key={p.id} className="p-4 tabular-nums">
                      {p.bedrooms > 0 ? `${p.bedrooms} Bed · ` : ''}
                      {p.bathrooms} Bath
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-[#252525]/65">Built-Up / Carpet</td>
                  {compareProperties.map((p) => (
                    <td key={p.id} className="p-4 tabular-nums">
                      {p.builtUpAreaSqFt.toLocaleString('en-US')} /{' '}
                      {p.carpetAreaSqFt.toLocaleString('en-US')} sq ft
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 text-xs font-medium text-[#252525]/65">Furnishing & Possession</td>
                  {compareProperties.map((p) => (
                    <td key={p.id} className="p-4">
                      {p.furnishing} · {p.possessionStatus}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Saved Wishlist */}
      <section className="space-y-6">
        <h2 className="font-serif text-3xl text-[#142B45] pb-4 border-b border-[#E6E2DA]">
          Saved Wishlist ({savedProperties.length})
        </h2>
        {savedProperties.length === 0 ? (
          <p className="text-sm text-[#252525]/70">
            Tap the heart icon on any property to bookmark listings here for later review.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {savedProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed */}
      {recentProperties.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-serif text-2xl text-[#142B45] pb-4 border-b border-[#E6E2DA]">
            Recently Viewed Properties
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {recentProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </section>
      )}

      {/* Property Inquiry Tracking */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl text-[#142B45] pb-4 border-b border-[#E6E2DA]">
          Your Submitted Enquiries ({trackedInquiries.length})
        </h2>
        {trackedInquiries.length === 0 ? (
          <p className="text-sm text-[#252525]/70">
            Submitted property inquiries and site visit requests from this browser will display
            their reference numbers here.
          </p>
        ) : (
          <div className="bg-white border border-[#E6E2DA] divide-y divide-[#ECE8DF]">
            {trackedInquiries.map((inq) => (
              <div
                key={inq.id}
                className="p-4 flex flex-wrap items-center justify-between gap-4 text-sm"
              >
                <div>
                  <span className="font-mono text-xs text-[#C5A46D]">{inq.id}</span>
                  <p className="font-medium text-[#142B45]">
                    {inq.requestType}
                    {inq.propertyTitle ? ` · ${inq.propertyTitle}` : ''}
                  </p>
                </div>
                <span className="text-xs text-[#252525]/65 tabular-nums">
                  {new Date(inq.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
