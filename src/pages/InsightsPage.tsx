import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

const FAQS = [
  {
    q: 'How do I schedule a private property viewing?',
    a: 'Open any property listing and select "Site Visit" inside the enquiry panel, or call our advisory desk directly. Viewings are confirmed with an advisor and tailored to your schedule.',
  },
  {
    q: 'What happens after I submit a property via "List Your Property"?',
    a: 'Your property record is saved in our administrative review queue. An advisor reviews specifications, verifies ownership contact details, and prepares comparable pricing guidance before approving publication.',
  },
  {
    q: 'Are the listings currently displayed live company inventory?',
    a: 'Sample listings marked "Sample Listing" are demonstration records designed to showcase search, mapping, and brochure capabilities until replaced with live company inventory in the Admin Portal.',
  },
  {
    q: 'Do you assist with both residential purchases and commercial leases?',
    a: 'Yes. Our advisory supports residential sales, executive rentals, Class-A office suites, flagship retail spaces, and entitled land parcels.',
  },
];

export function InsightsPage() {
  const { navigate, articles } = useApp();
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(articles[0]?.id || null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#252525]/65">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#142B45] cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#142B45] font-medium">Insights & FAQ</span>
      </nav>

      <section className="space-y-8">
        <div className="max-w-2xl pb-6 border-b border-[#E6E2DA]">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
            Editorial Journal
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-2">
            Real Estate Insights & Market Notes
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {articles.map((article) => {
            const isOpen = expandedArticleId === article.id;
            return (
              <article key={article.id} className="bg-white border border-[#E6E2DA] p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#252525]/65">
                    <span className="text-[#142B45] font-medium">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h2 className="font-serif text-2xl text-[#142B45] mt-2 leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-sm text-[#252525]/75 mt-3 leading-relaxed">
                    {article.excerpt}
                  </p>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-[#ECE8DF] space-y-3 text-sm text-[#252525]/85 leading-relaxed">
                      {article.content.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedArticleId(isOpen ? null : article.id)}
                  className="mt-5 text-left text-xs font-medium text-[#142B45] hover:text-[#C5A46D] cursor-pointer"
                >
                  {isOpen ? 'Collapse Article' : 'Read Full Brief'}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-white border border-[#E6E2DA] p-8 sm:p-10">
        <div className="pb-6 border-b border-[#ECE8DF]">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C5A46D]">
            Client Guidance
          </p>
          <h2 className="font-serif text-3xl text-[#142B45] mt-2">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-[#ECE8DF] mt-4">
          {FAQS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left font-serif text-lg text-[#142B45] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm text-[#252525]/80 leading-relaxed max-w-3xl">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
