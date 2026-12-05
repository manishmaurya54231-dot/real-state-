import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

export function Footer() {
  const { navigate, settings, wishlist, compareIds } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subFeedback, setSubFeedback] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(newsletterEmail.trim())) {
      setSubState('error');
      setSubFeedback('Enter a valid email address.');
      return;
    }
    setSubState('loading');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType: 'Newsletter',
          email: newsletterEmail.trim(),
          intent: 'Advisory',
          message: 'Quarterly real estate market briefing subscription.',
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Subscription failed.');
      setSubState('success');
      setSubFeedback(data.message || 'Subscribed.');
      setNewsletterEmail('');
    } catch (err) {
      setSubState('error');
      setSubFeedback(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    }
  };

  return (
    <footer className="bg-[#142B45] text-white border-t border-[#1E3B5E]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Configurable Office Info */}
          <div className="lg:col-span-4 space-y-4">
            <p className="font-serif text-2xl font-medium tracking-tight text-white">
              {settings?.agencyName || 'Aurelia Estates'}
            </p>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {settings?.tagline ||
                'Private real estate advisory curating residential residences and institutional commercial assets.'}
            </p>
            <div className="pt-2 text-xs text-white/70 space-y-1.5 leading-relaxed">
              <p>{settings?.officeAddress}</p>
              <p>
                <a href={`tel:${settings?.phoneHref}`} className="hover:text-[#C5A46D]">
                  {settings?.phoneDisplay}
                </a>
                <span className="mx-2 text-white/35">·</span>
                <a href={`mailto:${settings?.email}`} className="hover:text-[#C5A46D]">
                  {settings?.email}
                </a>
              </p>
              <p>{settings?.businessHours}</p>
            </div>
          </div>

          {/* Column 2: Explore Portfolio */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C5A46D]">
              Portfolio
            </h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/properties?listingType=Buy')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  Properties for Sale
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/properties?listingType=Rent')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  Luxury Leasing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  New Projects
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/sell')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  List Your Property
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/saved')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  Saved & Compare ({wishlist.length + compareIds.length})
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Advisory & Company */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C5A46D]">
              Advisory
            </h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  Our Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/insights')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  Insights & FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  Contact Office
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="hover:text-[#C5A46D] cursor-pointer"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Market Briefing Newsletter */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C5A46D]">
              Market Briefing
            </h4>
            <p className="text-sm text-white/75">
              Receive quarterly architectural market notes and newly released listings.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email address for market briefing"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:border-[#C5A46D]"
              />
              <button
                type="submit"
                disabled={subState === 'loading'}
                className="px-4 py-2.5 text-xs font-medium bg-[#C5A46D] text-[#142B45] hover:bg-[#d5b57e] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {subState === 'loading' ? '...' : 'Subscribe'}
              </button>
            </form>
            {subFeedback && (
              <p
                className={`text-xs ${
                  subState === 'error' ? 'text-red-300' : 'text-[#C5A46D]'
                }`}
              >
                {subFeedback}
              </p>
            )}

            <div className="flex items-center gap-5 pt-3 text-xs text-white/70">
              <a
                href={settings?.socialLinks?.linkedin || 'https://linkedin.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#C5A46D]"
              >
                LinkedIn
              </a>
              <a
                href={settings?.socialLinks?.instagram || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#C5A46D]"
              >
                Instagram
              </a>
              <a
                href={settings?.socialLinks?.youtube || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#C5A46D]"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {settings?.agencyName || 'Aurelia Estates'}. All rights
            reserved.
          </p>
          <p>
            Sample portfolio records are clearly labeled for demonstration until replaced by live
            agency inventory.
          </p>
        </div>
      </div>
    </footer>
  );
}
