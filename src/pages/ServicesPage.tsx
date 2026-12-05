import { ArrowRight, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { LeadForm } from '../components/LeadForm.tsx';
import { useApp } from '../context/AppContext.tsx';

const SERVICES = [
  {
    num: '01',
    title: 'Property Buying Assistance',
    intent: 'Buying' as const,
    description:
      'End-to-end buyer representation including off-market sourcing, comparative valuation modeling, inspection coordination, and structured offer negotiation.',
  },
  {
    num: '02',
    title: 'Property Selling Assistance',
    intent: 'Selling' as const,
    description:
      'Strategic pricing analysis, architectural photography direction, buyer financial pre-qualification, and private viewing management from listing through closing.',
  },
  {
    num: '03',
    title: 'Residential Property Rentals',
    intent: 'Renting' as const,
    description:
      'Executive leasing services matching qualified tenants with curated apartments, penthouses, and private villas under clear lease protections.',
  },
  {
    num: '04',
    title: 'Commercial Property Leasing',
    intent: 'Renting' as const,
    description:
      'Office suite and flagship retail representation covering tenant improvement allowances, zoning fit, expansion options, and occupancy cost benchmarking.',
  },
  {
    num: '05',
    title: 'Real Estate Investment Consulting',
    intent: 'Advisory' as const,
    description:
      'Yield analysis, capital preservation reviews, and asset allocation advisory across residential developments, income properties, and commercial floors.',
  },
  {
    num: '06',
    title: 'Property Valuation',
    intent: 'Advisory' as const,
    description:
      'Evidence-based market valuation briefs grounded in verified closed comparables, micro-neighborhood liquidity, and physical asset condition.',
  },
  {
    num: '07',
    title: 'Property Management',
    intent: 'Advisory' as const,
    description:
      'Ongoing stewardship for absentee and portfolio owners including tenant liaison, preventative maintenance scheduling, and annual lease renewals.',
  },
  {
    num: '08',
    title: 'Land and Plot Consultation',
    intent: 'Buying' as const,
    description:
      'Due diligence on entitled residential parcels and development land covering setback regulations, utility access, and architectural massing feasibility.',
  },
  {
    num: '09',
    title: 'Real Estate Documentation Assistance',
    intent: 'Advisory' as const,
    description:
      'Coordinated preparation and review of sale agreements, lease schedules, disclosure packets, and closing checklists alongside your legal counsel.',
  },
];

export function ServicesPage() {
  const { navigate } = useApp();
  const [selectedService, setSelectedService] = useState(SERVICES[0]);

  const scrollToForm = (service: (typeof SERVICES)[number]) => {
    setSelectedService(service);
    document.getElementById('service-enquiry-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-14">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#252525]/65">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#142B45] cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#142B45] font-medium">Services</span>
      </nav>

      <div className="max-w-3xl pb-8 border-b border-[#E6E2DA]">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
          Advisory Capabilities
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#142B45] mt-2">
          Comprehensive Real Estate Services
        </h1>
        <p className="text-sm sm:text-base text-[#252525]/75 mt-3 leading-relaxed">
          Select any service mandate below to connect directly with the responsible advisory desk.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((service) => (
          <article
            key={service.num}
            className="bg-white border border-[#E6E2DA] p-6 sm:p-7 flex flex-col justify-between hover:border-[#C5A46D] transition-colors"
          >
            <div>
              <span className="font-serif text-lg text-[#C5A46D]">{service.num}.</span>
              <h2 className="font-serif text-2xl text-[#142B45] mt-2">{service.title}</h2>
              <p className="text-sm text-[#252525]/75 mt-3 leading-relaxed">
                {service.description}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#ECE8DF]">
              <button
                type="button"
                onClick={() => scrollToForm(service)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#142B45] hover:text-[#C5A46D] cursor-pointer"
              >
                <span>Request Consultation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <div id="service-enquiry-form" className="pt-4">
        <LeadForm
          key={selectedService.title}
          requestType="Consultation"
          defaultIntent={selectedService.intent}
          heading={`Book Consultation: ${selectedService.title}`}
          subheading="Provide your contact details and requirements so our specialist can prepare relevant comparables."
          submitLabel="Book Consultation"
        />
      </div>
    </div>
  );
}
