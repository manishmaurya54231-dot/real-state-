import { ArrowRight, ChevronRight, Mail, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

const AGENCY_OFFICE_IMAGE = '/src/assets/images/about_agency_office_1796461392219.jpg';

export function AboutPage() {
  const { navigate, settings, teamMembers } = useApp();

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#252525]/65">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#142B45] cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#142B45] font-medium">About Us</span>
      </nav>

      {/* Company Overview Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
              About {settings?.agencyName || 'Aurelia Estates'}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#142B45] mt-2 leading-tight">
              Principled advisory for residential and commercial real estate.
            </h1>
            <p className="text-sm sm:text-base text-[#252525]/80 mt-5 leading-relaxed">
              {settings?.aboutOverview}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E6E2DA]">
            <div>
              <h2 className="font-serif text-xl text-[#142B45]">Our Mission</h2>
              <p className="text-sm text-[#252525]/75 mt-2 leading-relaxed">{settings?.mission}</p>
            </div>
            <div>
              <h2 className="font-serif text-xl text-[#142B45]">Our Vision</h2>
              <p className="text-sm text-[#252525]/75 mt-2 leading-relaxed">{settings?.vision}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[340px] border border-[#E6E2DA] overflow-hidden bg-[#142B45]">
            <img
              src={AGENCY_OFFICE_IMAGE}
              alt={`${settings?.agencyName || 'Aurelia Estates'} private advisory salon`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Values & Expertise */}
      <section className="bg-white border border-[#E6E2DA] p-8 sm:p-12">
        <div className="max-w-2xl pb-8 border-b border-[#ECE8DF]">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
            Practice Standards
          </p>
          <h2 className="font-serif text-3xl text-[#142B45] mt-2">
            Core Values & Client Trust
          </h2>
          <p className="text-sm text-[#252525]/75 mt-2">
            Every residential purchase, commercial lease, or sale mandate follows documented
            diligence standards rather than transactional volume targets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          {(settings?.values || []).map((val, idx) => (
            <div key={val.title} className="space-y-2">
              <span className="font-serif text-lg text-[#C5A46D]">0{idx + 1}.</span>
              <h3 className="font-serif text-xl text-[#142B45]">{val.title}</h3>
              <p className="text-sm text-[#252525]/75 leading-relaxed">{val.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team Member Profiles */}
      <section>
        <div className="pb-8 border-b border-[#E6E2DA] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
              Advisory Leadership
            </p>
            <h2 className="font-serif text-3xl text-[#142B45] mt-2">Meet Our Team</h2>
          </div>
          <p className="text-xs text-[#252525]/65">
            Configurable team profiles managed via the Admin Portal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-8">
          {teamMembers.map((member) => (
            <article key={member.id} className="bg-white border border-[#E6E2DA] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 pb-5 border-b border-[#ECE8DF]">
                  <div className="w-14 h-14 bg-[#142B45] text-[#C5A46D] font-serif text-lg flex items-center justify-center shrink-0">
                    {member.initials}
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-[#142B45]">{member.name}</h3>
                    <p className="text-xs text-[#252525]/70 mt-0.5">{member.role}</p>
                  </div>
                </div>

                <p className="text-xs font-medium text-[#C5A46D] mt-4">{member.specialty}</p>
                <p className="text-sm text-[#252525]/80 mt-2 leading-relaxed">{member.bio}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#ECE8DF] flex flex-wrap gap-4 text-xs text-[#142B45]">
                <a href={`mailto:${member.email}`} className="inline-flex items-center gap-1.5 hover:text-[#C5A46D]">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email</span>
                </a>
                <a href={`tel:${member.phone}`} className="inline-flex items-center gap-1.5 hover:text-[#C5A46D]">
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-[#142B45] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="font-serif text-3xl text-white">Discuss Your Real Estate Objectives</h2>
          <p className="text-sm text-white/75 mt-2 max-w-xl">
            Connect directly with our advisory desk for tailored property curation, portfolio
            valuation, or leasing representation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/contact')}
          className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-medium bg-[#C5A46D] text-[#142B45] hover:bg-[#d5b57e] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Contact Our Office</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
