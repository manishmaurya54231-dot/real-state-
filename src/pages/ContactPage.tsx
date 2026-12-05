import { ChevronRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { LeadForm } from '../components/LeadForm.tsx';
import { PropertyMap } from '../components/PropertyMap.tsx';
import { useApp } from '../context/AppContext.tsx';

export function ContactPage() {
  const { navigate, settings } = useApp();

  const officeLat = settings?.officeLat ?? 40.7634;
  const officeLng = settings?.officeLng ?? -73.9735;
  const whatsappUrl = `https://wa.me/${(settings?.whatsappNumber || '12125550184').replace(
    /[^\d]/g,
    ''
  )}`;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#252525]/65">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#142B45] cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#142B45] font-medium">Contact</span>
      </nav>

      <div className="max-w-2xl pb-8 border-b border-[#E6E2DA]">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
          Advisory Desk
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#142B45] mt-2">
          Connect With Our Office
        </h1>
        <p className="text-sm sm:text-base text-[#252525]/75 mt-3">
          Schedule a private consultation, request a callback, or visit our flagship office.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Configurable Business Information + Google Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6E2DA] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#142B45]">Office Directory</h2>

            <div className="space-y-4 text-sm text-[#252525]/85">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" />
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#252525]/55 block">
                    Business Address
                  </span>
                  <p className="mt-0.5">{settings?.officeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" />
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#252525]/55 block">
                    Direct Telephone
                  </span>
                  <a
                    href={`tel:${settings?.phoneHref}`}
                    className="mt-0.5 inline-block font-medium text-[#142B45] hover:text-[#C5A46D]"
                  >
                    {settings?.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" />
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#252525]/55 block">
                    Official Email
                  </span>
                  <a
                    href={`mailto:${settings?.email}`}
                    className="mt-0.5 inline-block font-medium text-[#142B45] hover:text-[#C5A46D]"
                  >
                    {settings?.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" />
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#252525]/55 block">
                    Business Hours
                  </span>
                  <p className="mt-0.5">{settings?.businessHours}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#ECE8DF] flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E]"
              >
                Message on WhatsApp
              </a>
              <a
                href={settings?.socialLinks?.linkedin || 'https://linkedin.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-xs font-medium border border-[#D8D3C8] text-[#142B45] hover:border-[#142B45]"
              >
                LinkedIn
              </a>
              <a
                href={settings?.socialLinks?.instagram || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-xs font-medium border border-[#D8D3C8] text-[#142B45] hover:border-[#142B45]"
              >
                Instagram
              </a>
            </div>
          </div>

          <PropertyMap
            center={{ lat: officeLat, lng: officeLng }}
            zoom={15}
            heightClass="h-[340px]"
            markers={[
              {
                id: 'office-hq',
                title: settings?.agencyName || 'Aurelia Estates',
                subtitle: settings?.officeAddress || '',
                lat: officeLat,
                lng: officeLng,
              },
            ]}
          />
        </div>

        {/* Right: Lead Generation Contact Form */}
        <div className="lg:col-span-7">
          <LeadForm
            requestType="General Contact"
            heading="Send a Direct Enquiry"
            subheading="Specify whether you are buying, selling, leasing, or requesting a callback."
            submitLabel="Send Message"
          />
        </div>
      </div>
    </div>
  );
}
