import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  Article,
  Lead,
  Property,
  SiteSettings,
  TeamMember,
  Testimonial,
} from '../types/realestate.ts';

export interface InquiryRecord {
  id: string;
  requestType: string;
  propertyTitle?: string;
  createdAt: string;
}

interface BootstrapResponse {
  settings: SiteSettings;
  properties: Property[];
  testimonials: Testimonial[];
  teamMembers: TeamMember[];
  articles: Article[];
}

interface AppContextValue {
  currentPath: string;
  navigate: (to: string) => void;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  settings: SiteSettings | null;
  properties: Property[];
  testimonials: Testimonial[];
  teamMembers: TeamMember[];
  articles: Article[];
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  recentlyViewedIds: string[];
  recordViewedProperty: (id: string) => void;
  trackedInquiries: InquiryRecord[];
  trackInquiry: (lead: Lead) => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  mapsQuotaExceeded: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function readStoredIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readStoredInquiries(): InquiryRecord[] {
  try {
    const raw = localStorage.getItem('aurelia_inquiries');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);

  const [wishlist, setWishlist] = useState<string[]>(() => readStoredIds('aurelia_wishlist'));
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStoredIds('aurelia_recent')
  );
  const [trackedInquiries, setTrackedInquiries] = useState<InquiryRecord[]>(() =>
    readStoredInquiries()
  );

  // Admin Bearer token lives strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    const [pathname] = normalized.split('?');
    if (window.location.pathname + window.location.search !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(pathname || '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as BootstrapResponse;
      setSettings(data.settings);
      setProperties(data.properties);
      setTestimonials(data.testimonials);
      setTeamMembers(data.teamMembers);
      setArticles(data.articles);
    } catch (err) {
      console.error('Bootstrap fetch error:', err);
      setError('Unable to load property portfolio from the server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  // Inject Google Analytics 4 only when configured
  useEffect(() => {
    const gaId =
      settings?.gaMeasurementId?.trim() ||
      (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
    if (document.getElementById('ga-script-tag')) return;
    const script = document.createElement('script');
    script.id = 'ga-script-tag';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
    const w = window as Window & { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push(['js', new Date()]);
    w.dataLayer.push(['config', gaId]);
  }, [settings?.gaMeasurementId]);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('aurelia_wishlist', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const recordViewedProperty = useCallback((id: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 6);
      try {
        localStorage.setItem('aurelia_recent', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const trackInquiry = useCallback((lead: Lead) => {
    setTrackedInquiries((prev) => {
      const next = [
        {
          id: lead.id,
          requestType: lead.requestType,
          propertyTitle: lead.interestedPropertyTitle,
          createdAt: lead.createdAt,
        },
        ...prev,
      ].slice(0, 12);
      try {
        localStorage.setItem('aurelia_inquiries', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentPath,
        navigate,
        loading,
        error,
        refreshData,
        settings,
        properties,
        testimonials,
        teamMembers,
        articles,
        wishlist,
        toggleWishlist,
        compareIds,
        toggleCompare,
        clearCompare,
        recentlyViewedIds,
        recordViewedProperty,
        trackedInquiries,
        trackInquiry,
        adminToken,
        setAdminToken,
        mapsQuotaExceeded,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function formatCurrency(price: number, listingType: 'Buy' | 'Rent'): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);
  return listingType === 'Rent' ? `${formatted} / mo` : formatted;
}
