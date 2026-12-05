import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Buy', path: '/properties?listingType=Buy' },
  { label: 'Rent', path: '/properties?listingType=Rent' },
  { label: 'Sell', path: '/sell' },
  { label: 'Projects', path: '/projects' },
  { label: 'About Us', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export function Navbar() {
  const { currentPath, navigate, settings, wishlist, compareIds } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandName = settings?.agencyName || 'Aurelia Estates';

  const handleLink = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-md border-b border-[#E6E2DA]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLink('/')}
          className="font-serif text-xl md:text-2xl font-semibold tracking-tight text-[#142B45] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A46D] cursor-pointer"
        >
          {brandName}
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-[#252525]/80"
        >
          {NAV_LINKS.map((item) => {
            const basePath = item.path.split('?')[0];
            const isActive =
              item.path === '/'
                ? currentPath === '/'
                : currentPath === basePath &&
                  (!item.path.includes('?') ||
                    window.location.search === `?${item.path.split('?')[1]}`);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLink(item.path)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-[#142B45] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A46D] ${
                  isActive ? 'text-[#142B45] font-semibold' : ''
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C5A46D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('/sell')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium tracking-wide text-white bg-[#142B45] hover:bg-[#1D3B5E] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
          >
            List Your Property
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#142B45] border border-[#E6E2DA] bg-white hover:bg-[#F8F7F4] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E6E2DA] bg-white px-4 py-5 space-y-1">
          {NAV_LINKS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.path)}
              className="block w-full text-left px-3 py-3 text-sm font-medium text-[#252525] hover:bg-[#F8F7F4] hover:text-[#142B45] border-b border-[#F2EFE9] cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLink('/services')}
            className="block w-full text-left px-3 py-3 text-sm font-medium text-[#252525] hover:bg-[#F8F7F4] border-b border-[#F2EFE9] cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleLink('/insights')}
            className="block w-full text-left px-3 py-3 text-sm font-medium text-[#252525] hover:bg-[#F8F7F4] border-b border-[#F2EFE9] cursor-pointer"
          >
            Insights & FAQ
          </button>
          <button
            type="button"
            onClick={() => handleLink('/saved')}
            className="block w-full text-left px-3 py-3 text-sm font-medium text-[#252525] hover:bg-[#F8F7F4] border-b border-[#F2EFE9] cursor-pointer"
          >
            Saved & Compare ({wishlist.length + compareIds.length})
          </button>
          <button
            type="button"
            onClick={() => handleLink('/admin')}
            className="block w-full text-left px-3 py-3 text-sm font-medium text-[#142B45] hover:bg-[#F8F7F4] cursor-pointer"
          >
            Admin Portal
          </button>
          <div className="pt-3">
            <button
              type="button"
              onClick={() => handleLink('/sell')}
              className="w-full py-3 px-4 text-xs font-medium tracking-wide text-white bg-[#142B45] hover:bg-[#1D3B5E] cursor-pointer"
            >
              List Your Property
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
