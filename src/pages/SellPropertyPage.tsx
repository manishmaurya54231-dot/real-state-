import { CheckCircle2, ChevronRight, Upload, X } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { PROPERTY_CATEGORIES, type PropertyCategory } from '../types/realestate.ts';

export function SellPropertyPage() {
  const { navigate } = useApp();

  const [ownerName, setOwnerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [propertyLocation, setPropertyLocation] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyCategory>('Residential Properties');
  const [listingType, setListingType] = useState<'Buy' | 'Rent'>('Buy');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [propertySizeSqFt, setPropertySizeSqFt] = useState('');
  const [bedrooms, setBedrooms] = useState('3');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [honeypot, setHoneypot] = useState('');

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files).slice(0, 5)) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          throw new Error('Only JPEG, PNG, or WEBP property images are supported.');
        }
        if (file.size > 4 * 1024 * 1024) {
          throw new Error(`${file.name} exceeds the 4 MB per-image limit.`);
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read image file.'));
          reader.readAsDataURL(file);
        });

        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl }),
        });
        const payload = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !payload.url) {
          throw new Error(payload.error || 'Image upload failed.');
        }
        uploadedUrls.push(payload.url);
      }
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 6));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (ownerName.trim().length < 2) {
      setErrorMsg('Please enter the property owner or authorized representative name.');
      return;
    }
    if (contactNumber.replace(/[^\d]/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!city.trim() || !propertyLocation.trim()) {
      setErrorMsg('Please specify both city and street/neighborhood location.');
      return;
    }
    if (!Number(expectedPrice) || Number(expectedPrice) <= 0) {
      setErrorMsg('Please enter your expected price.');
      return;
    }
    if (!Number(propertySizeSqFt) || Number(propertySizeSqFt) <= 0) {
      setErrorMsg('Please enter property size in sq ft.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName: ownerName.trim(),
          contactNumber: contactNumber.trim(),
          email: email.trim(),
          city: city.trim(),
          propertyLocation: propertyLocation.trim(),
          propertyType,
          listingType,
          expectedPrice: Number(expectedPrice),
          propertySizeSqFt: Number(propertySizeSqFt),
          bedrooms: Number(bedrooms) || 0,
          description: description.trim(),
          images,
          website: honeypot,
        }),
      });
      const data = (await res.json()) as { submission?: { id: string }; error?: string };
      if (!res.ok || !data.submission) {
        throw new Error(data.error || 'Could not record property submission.');
      }
      setSubmittedId(data.submission.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#252525]/65 mb-6">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#142B45] cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#142B45] font-medium">List Your Property</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-4 space-y-6">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
            Owner Advisory & Listing Intake
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#142B45]">
            List Your Property With Aurelia Estates
          </h1>
          <p className="text-sm text-[#252525]/80 leading-relaxed">
            Submit property specifications, pricing expectations, and photography. Every owner
            submission enters our administrative review queue for verification and comparable
            valuation prior to live publication.
          </p>

          <div className="bg-white border border-[#E6E2DA] p-6 space-y-4">
            <h2 className="font-serif text-lg text-[#142B45]">What Happens Next</h2>
            <ol className="space-y-3 text-xs text-[#252525]/80 leading-relaxed">
              <li>
                <strong className="text-[#142B45]">01. Editorial Review:</strong> An advisor reviews
                your submitted specifications and location details.
              </li>
              <li>
                <strong className="text-[#142B45]">02. Comparable Valuation:</strong> We prepare
                neighborhood pricing guidance before publishing.
              </li>
              <li>
                <strong className="text-[#142B45]">03. Qualified Publication:</strong> Once approved
                in our CMS, your listing goes live to vetted buyers and tenants.
              </li>
            </ol>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#E6E2DA] p-6 sm:p-10">
          {submittedId ? (
            <div className="py-6 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-[#C5A46D] shrink-0" />
                <div>
                  <h2 className="font-serif text-2xl text-[#142B45]">
                    Property Submission Received
                  </h2>
                  <p className="text-sm text-[#252525]/80 mt-2">
                    Your property intake has been stored for administrator review under reference{' '}
                    <span className="font-mono font-semibold text-[#142B45]">{submittedId}</span>.
                  </p>
                  <p className="text-xs text-[#252525]/65 mt-2">
                    Once reviewed and approved by an administrator, it will be published to the live
                    portfolio.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedId(null);
                        setOwnerName('');
                        setContactNumber('');
                        setEmail('');
                        setCity('');
                        setPropertyLocation('');
                        setExpectedPrice('');
                        setPropertySizeSqFt('');
                        setDescription('');
                        setImages([]);
                      }}
                      className="px-5 py-2.5 text-xs font-medium bg-[#142B45] text-white cursor-pointer"
                    >
                      Submit Another Property
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/properties')}
                      className="px-5 py-2.5 text-xs font-medium border border-[#142B45] text-[#142B45] cursor-pointer"
                    >
                      Browse Portfolio
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <h2 className="font-serif text-2xl text-[#142B45] pb-3 border-b border-[#ECE8DF]">
                  Owner & Property Details
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="sell-owner" className="block text-xs font-medium mb-1">
                    Owner Name *
                  </label>
                  <input
                    id="sell-owner"
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
                  />
                </div>
                <div>
                  <label htmlFor="sell-phone" className="block text-xs font-medium mb-1">
                    Contact Number *
                  </label>
                  <input
                    id="sell-phone"
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
                  />
                </div>
                <div>
                  <label htmlFor="sell-email" className="block text-xs font-medium mb-1">
                    Email Address *
                  </label>
                  <input
                    id="sell-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sell-city" className="block text-xs font-medium mb-1">
                    City *
                  </label>
                  <input
                    id="sell-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. New York"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
                  />
                </div>
                <div>
                  <label htmlFor="sell-loc" className="block text-xs font-medium mb-1">
                    Property Location / Street Address *
                  </label>
                  <input
                    id="sell-loc"
                    type="text"
                    required
                    value={propertyLocation}
                    onChange={(e) => setPropertyLocation(e.target.value)}
                    placeholder="e.g. 520 Park Avenue, Upper East Side"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="sell-intent" className="block text-xs font-medium mb-1">
                    Listing Mandate
                  </label>
                  <select
                    id="sell-intent"
                    value={listingType}
                    onChange={(e) => setListingType(e.target.value as 'Buy' | 'Rent')}
                    className="w-full px-3 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                  >
                    <option value="Buy">For Sale</option>
                    <option value="Rent">For Lease / Rent</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sell-type" className="block text-xs font-medium mb-1">
                    Property Type
                  </label>
                  <select
                    id="sell-type"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value as PropertyCategory)}
                    className="w-full px-3 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                  >
                    {PROPERTY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sell-price" className="block text-xs font-medium mb-1">
                    Expected Price (USD) *
                  </label>
                  <input
                    id="sell-price"
                    type="number"
                    required
                    min={1}
                    value={expectedPrice}
                    onChange={(e) => setExpectedPrice(e.target.value)}
                    placeholder={listingType === 'Rent' ? '15000' : '3200000'}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="sell-size" className="block text-xs font-medium mb-1">
                    Size (Sq Ft) *
                  </label>
                  <input
                    id="sell-size"
                    type="number"
                    required
                    min={100}
                    value={propertySizeSqFt}
                    onChange={(e) => setPropertySizeSqFt(e.target.value)}
                    placeholder="3200"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sell-beds" className="block text-xs font-medium mb-1">
                    Bedrooms (0 for Commercial / Land)
                  </label>
                  <input
                    id="sell-beds"
                    type="number"
                    min={0}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sell-desc" className="block text-xs font-medium mb-1">
                  Property Description & Architectural Highlights
                </label>
                <textarea
                  id="sell-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe layout, recent renovations, exposures, parking, and unique features..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] focus:outline-none focus:border-[#142B45]"
                />
              </div>

              {/* Property Image Uploader */}
              <div>
                <span className="block text-xs font-medium mb-2">
                  Property Photographs (JPEG, PNG, WEBP · Max 4 MB each)
                </span>
                <label className="flex flex-col items-center justify-center border border-dashed border-[#C5A46D] bg-[#F8F7F4] p-6 text-center cursor-pointer hover:bg-[#F2EFE8] transition-colors">
                  <Upload className="w-5 h-5 text-[#142B45] mb-2" />
                  <span className="text-xs font-medium text-[#142B45]">
                    {uploading ? 'Uploading photographs...' : 'Select Property Images to Upload'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-3">
                    {images.map((url) => (
                      <div key={url} className="relative aspect-[4/3] border border-[#E6E2DA] overflow-hidden">
                        <img src={url} alt="Uploaded property" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((item) => item !== url))}
                          aria-label="Remove uploaded image"
                          className="absolute top-1 right-1 w-6 h-6 bg-[#142B45] text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {errorMsg && (
                <div role="alert" className="p-3 text-xs text-red-800 bg-red-50 border border-red-200">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || uploading}
                className="px-7 py-3.5 text-xs font-medium tracking-wide bg-[#142B45] text-white hover:bg-[#1D3B5E] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting for Review...' : 'Submit Property for Review'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
