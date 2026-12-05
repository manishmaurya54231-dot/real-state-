import {
  Building2,
  Check,
  Edit3,
  Lock,
  LogOut,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { formatCurrency, useApp } from '../context/AppContext.tsx';
import {
  COMMON_AMENITIES,
  PROPERTY_CATEGORIES,
  type Lead,
  type LeadStatus,
  type NotificationLog,
  type Property,
  type PropertyCategory,
  type PropertyStatus,
  type PropertySubmission,
  type SiteSettings,
  type TeamMember,
  type Testimonial,
} from '../types/realestate.ts';

type AdminTab = 'properties' | 'leads' | 'submissions' | 'content' | 'settings';

interface AdminOverviewData {
  properties: Property[];
  leads: Lead[];
  submissions: PropertySubmission[];
  testimonials: Testimonial[];
  teamMembers: TeamMember[];
  settings: SiteSettings;
  notificationLogs: NotificationLog[];
}

export function AdminPage() {
  const { adminToken, setAdminToken, refreshData } = useApp();

  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    envConfigured: boolean;
    requiresInitialSetup: boolean;
  } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('properties');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Add / Edit Property modal state
  const [editingProperty, setEditingProperty] = useState<Partial<Property> | null>(null);
  const [propSaving, setPropSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Testimonial & Team form state
  const [newTestName, setNewTestName] = useState('');
  const [newTestRole, setNewTestRole] = useState('');
  const [newTestType, setNewTestType] = useState('Residential Acquisition');
  const [newTestQuote, setNewTestQuote] = useState('');

  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamRole, setNewTeamRole] = useState('');
  const [newTeamSpec, setNewTeamSpec] = useState('');
  const [newTeamBio, setNewTeamBio] = useState('');

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((d) => setAuthStatus(d))
      .catch(() => setAuthStatus({ configured: false, envConfigured: false, requiresInitialSetup: false }));
  }, []);

  const fetchOverview = useCallback(async () => {
    if (!adminToken) return;
    setDataLoading(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        return;
      }
      const data = (await res.json()) as AdminOverviewData;
      setOverview(data);
      setSettingsForm(data.settings);
    } catch {
      setActionBanner('Failed to fetch dashboard data.');
    } finally {
      setDataLoading(false);
    }
  }, [adminToken, setAdminToken]);

  useEffect(() => {
    if (adminToken) {
      void fetchOverview();
    }
  }, [adminToken, fetchOverview]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) throw new Error(data.error || 'Setup failed.');
      setAdminToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to complete setup.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) throw new Error(data.error || 'Invalid credentials.');
      setAdminToken(data.token);
      setPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminToken || ''}`,
  });

  const handleUploadPropertyImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProperty) return;
    setUploadingImg(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || 'Upload error');
      setEditingProperty((prev) =>
        prev ? { ...prev, images: [...(prev.images || []), data.url!] } : prev
      );
    } catch (err) {
      setActionBanner(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProperty) return;
    setPropSaving(true);
    try {
      const isEdit = Boolean(editingProperty.id);
      const url = isEdit
        ? `/api/admin/properties/${editingProperty.id}`
        : '/api/admin/properties';
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify(editingProperty),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to save property.');
      setEditingProperty(null);
      setActionBanner(isEdit ? 'Property updated.' : 'New property published.');
      await fetchOverview();
      await refreshData();
    } catch (err) {
      setActionBanner(err instanceof Error ? err.message : 'Unable to save property.');
    } finally {
      setPropSaving(false);
    }
  };

  const handleQuickPatchProperty = async (id: string, patch: Partial<Property>) => {
    const res = await fetch(`/api/admin/properties/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchOverview();
      await refreshData();
    }
  };

  const handleDeleteProperty = async (id: string) => {
    const res = await fetch(`/api/admin/properties/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      setActionBanner('Property removed.');
      await fetchOverview();
      await refreshData();
    }
  };

  const handleLeadStatus = async (id: string, status: LeadStatus) => {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleApproveSubmission = async (id: string) => {
    const res = await fetch(`/api/admin/submissions/${id}/approve`, {
      method: 'POST',
      headers: authHeaders(),
    });
    if (res.ok) {
      setActionBanner('Submission approved and published as a live property listing.');
      await fetchOverview();
      await refreshData();
    }
  };

  const handleRejectSubmission = async (id: string) => {
    const res = await fetch(`/api/admin/submissions/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ reviewStatus: 'rejected' }),
    });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/testimonials', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        clientName: newTestName,
        roleOrLocation: newTestRole,
        transactionType: newTestType,
        quote: newTestQuote,
      }),
    });
    if (res.ok) {
      setNewTestName('');
      setNewTestRole('');
      setNewTestQuote('');
      await fetchOverview();
      await refreshData();
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE', headers: authHeaders() });
    await fetchOverview();
    await refreshData();
  };

  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/team', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        name: newTeamName,
        role: newTeamRole,
        specialty: newTeamSpec,
        bio: newTeamBio,
      }),
    });
    if (res.ok) {
      setNewTeamName('');
      setNewTeamRole('');
      setNewTeamSpec('');
      setNewTeamBio('');
      await fetchOverview();
      await refreshData();
    }
  };

  const handleDeleteTeamMember = async (id: string) => {
    await fetch(`/api/admin/team/${id}`, { method: 'DELETE', headers: authHeaders() });
    await fetchOverview();
    await refreshData();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      setActionBanner('Site content & agency settings saved.');
      await fetchOverview();
      await refreshData();
    }
  };

  // Unauthenticated View (First-Run Setup or Login)
  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 lg:py-24">
        <div className="bg-white border border-[#E6E2DA] p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#142B45] text-[#C5A46D] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl text-[#142B45]">
                {authStatus?.requiresInitialSetup
                  ? 'Initialize Admin Access'
                  : 'Administrator Sign In'}
              </h1>
              <p className="text-xs text-[#252525]/65">Protected CMS & Lead Management Portal</p>
            </div>
          </div>

          {authStatus?.requiresInitialSetup ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <p className="text-xs text-[#252525]/75 leading-relaxed">
                No administrator passcode is set in environment variables yet. Create your initial
                administrator passcode (minimum 8 characters) to claim access.
              </p>
              <div>
                <label htmlFor="setup-pass" className="block text-xs font-medium mb-1">
                  Create Administrator Passcode
                </label>
                <input
                  id="setup-pass"
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                />
              </div>
              <div>
                <label htmlFor="setup-confirm" className="block text-xs font-medium mb-1">
                  Confirm Passcode
                </label>
                <input
                  id="setup-confirm"
                  type="password"
                  required
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                />
              </div>
              {authError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] cursor-pointer"
              >
                {authLoading ? 'Configuring...' : 'Claim Admin Access'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-pass" className="block text-xs font-medium mb-1">
                  Administrator Passcode
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                />
              </div>
              {authError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] cursor-pointer"
              >
                {authLoading ? 'Verifying...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E6E2DA]">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#C5A46D] font-medium">
            Administration & CMS
          </p>
          <h1 className="font-serif text-3xl text-[#142B45] mt-1">Agency Management Console</h1>
        </div>

        <button
          type="button"
          onClick={() => setAdminToken(null)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#D8D3C8] bg-white text-[#142B45] hover:border-[#142B45] cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* KPI Strip */}
      {overview && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E6E2DA] p-5">
            <span className="text-xs text-[#252525]/60">Active Listings</span>
            <p className="font-serif text-3xl text-[#142B45] mt-1 tabular-nums">
              {overview.properties.length}
            </p>
          </div>
          <div className="bg-white border border-[#E6E2DA] p-5">
            <span className="text-xs text-[#252525]/60">Customer Leads</span>
            <p className="font-serif text-3xl text-[#142B45] mt-1 tabular-nums">
              {overview.leads.length}
            </p>
          </div>
          <div className="bg-white border border-[#E6E2DA] p-5">
            <span className="text-xs text-[#252525]/60">Pending Owner Reviews</span>
            <p className="font-serif text-3xl text-[#142B45] mt-1 tabular-nums">
              {overview.submissions.filter((s) => s.reviewStatus === 'pending').length}
            </p>
          </div>
          <div className="bg-white border border-[#E6E2DA] p-5">
            <span className="text-xs text-[#252525]/60">Featured Inventory</span>
            <p className="font-serif text-3xl text-[#142B45] mt-1 tabular-nums">
              {overview.properties.filter((p) => p.featured).length}
            </p>
          </div>
        </div>
      )}

      {actionBanner && (
        <div className="p-3.5 bg-[#142B45] text-white text-xs flex items-center justify-between">
          <span>{actionBanner}</span>
          <button type="button" onClick={() => setActionBanner(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#E6E2DA]">
        {(
          [
            { id: 'properties', label: 'Properties' },
            { id: 'leads', label: 'Leads & Site Visits' },
            { id: 'submissions', label: 'Owner Submissions' },
            { id: 'content', label: 'Testimonials & Team' },
            { id: 'settings', label: 'Website Content & Settings' },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#142B45] text-white'
                : 'bg-white text-[#252525]/75 border border-b-0 border-[#E6E2DA] hover:text-[#142B45]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {dataLoading && !overview ? (
        <div className="h-64 bg-white border border-[#E6E2DA] animate-pulse" />
      ) : null}

      {/* TAB 1: PROPERTIES */}
      {overview && activeTab === 'properties' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#252525]/70">
              Manage property listings, availability, categories, photography, and featured flags.
            </p>
            <button
              type="button"
              onClick={() =>
                setEditingProperty({
                  title: '',
                  city: '',
                  locality: '',
                  address: '',
                  listingType: 'Buy',
                  status: 'For Sale',
                  category: 'Residential Properties',
                  price: 1500000,
                  bedrooms: 3,
                  bathrooms: 3,
                  balconies: 1,
                  parking: 2,
                  builtUpAreaSqFt: 2800,
                  carpetAreaSqFt: 2450,
                  furnishing: 'Semi-Furnished',
                  possessionStatus: 'Ready to Move',
                  featured: false,
                  isNewListing: true,
                  isProject: false,
                  isDemo: false,
                  amenities: ['Covered Parking', 'Security Surveillance'],
                  images: [],
                  description: '',
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#C5A46D]" />
              <span>Add Property</span>
            </button>
          </div>

          {/* Add / Edit Drawer Form */}
          {editingProperty && (
            <form
              onSubmit={handleSaveProperty}
              className="bg-white border border-[#C5A46D] p-6 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#ECE8DF]">
                <h2 className="font-serif text-xl text-[#142B45]">
                  {editingProperty.id ? 'Edit Property Listing' : 'Create New Property Listing'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProperty(null)}
                  className="text-xs text-[#252525]/65 hover:text-[#142B45] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Property Title *</label>
                  <input
                    type="text"
                    required
                    value={editingProperty.title || ''}
                    onChange={(e) =>
                      setEditingProperty((p) => (p ? { ...p, title: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={editingProperty.city || ''}
                    onChange={(e) =>
                      setEditingProperty((p) => (p ? { ...p, city: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Locality</label>
                  <input
                    type="text"
                    value={editingProperty.locality || ''}
                    onChange={(e) =>
                      setEditingProperty((p) => (p ? { ...p, locality: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium mb-1">Full Street Address *</label>
                  <input
                    type="text"
                    required
                    value={editingProperty.address || ''}
                    onChange={(e) =>
                      setEditingProperty((p) => (p ? { ...p, address: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select
                    value={editingProperty.category || 'Residential Properties'}
                    onChange={(e) =>
                      setEditingProperty((p) =>
                        p ? { ...p, category: e.target.value as PropertyCategory } : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                  >
                    {PROPERTY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Listing Type</label>
                  <select
                    value={editingProperty.listingType || 'Buy'}
                    onChange={(e) =>
                      setEditingProperty((p) =>
                        p
                          ? {
                              ...p,
                              listingType: e.target.value as 'Buy' | 'Rent',
                              status: e.target.value === 'Rent' ? 'For Rent' : 'For Sale',
                            }
                          : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                  >
                    <option value="Buy">Buy (For Sale)</option>
                    <option value="Rent">Rent (For Lease)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Price (USD) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingProperty.price || 0}
                    onChange={(e) =>
                      setEditingProperty((p) => (p ? { ...p, price: Number(e.target.value) } : p))
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Built-Up Area (Sq Ft)</label>
                  <input
                    type="number"
                    min={100}
                    value={editingProperty.builtUpAreaSqFt || 0}
                    onChange={(e) =>
                      setEditingProperty((p) =>
                        p ? { ...p, builtUpAreaSqFt: Number(e.target.value) } : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Bedrooms</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProperty.bedrooms ?? 0}
                    onChange={(e) =>
                      setEditingProperty((p) =>
                        p ? { ...p, bedrooms: Number(e.target.value) } : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProperty.bathrooms ?? 0}
                    onChange={(e) =>
                      setEditingProperty((p) =>
                        p ? { ...p, bathrooms: Number(e.target.value) } : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-5">
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProperty.featured)}
                      onChange={(e) =>
                        setEditingProperty((p) => (p ? { ...p, featured: e.target.checked } : p))
                      }
                    />
                    <span>Featured</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProperty.isProject)}
                      onChange={(e) =>
                        setEditingProperty((p) => (p ? { ...p, isProject: e.target.checked } : p))
                      }
                    />
                    <span>Project Launch</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProperty.isDemo)}
                      onChange={(e) =>
                        setEditingProperty((p) => (p ? { ...p, isDemo: e.target.checked } : p))
                      }
                    />
                    <span>Mark as Sample Listing</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProperty.description || ''}
                  onChange={(e) =>
                    setEditingProperty((p) => (p ? { ...p, description: e.target.value } : p))
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                />
              </div>

              {/* Amenities */}
              <div>
                <span className="block text-xs font-medium mb-2">Amenities</span>
                <div className="flex flex-wrap gap-3">
                  {COMMON_AMENITIES.map((amenity) => {
                    const checked = (editingProperty.amenities || []).includes(amenity);
                    return (
                      <label key={amenity} className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setEditingProperty((p) => {
                              if (!p) return p;
                              const current = p.amenities || [];
                              return {
                                ...p,
                                amenities: checked
                                  ? current.filter((a) => a !== amenity)
                                  : [...current, amenity],
                              };
                            })
                          }
                        />
                        <span>{amenity}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Upload Property Photo */}
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#D8D3C8] bg-[#F8F7F4] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImg ? 'Uploading...' : 'Upload Property Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadPropertyImage}
                    className="hidden"
                  />
                </label>
                <span className="text-xs text-[#252525]/60 tabular-nums">
                  {(editingProperty.images || []).length} image(s) attached
                </span>
              </div>

              <button
                type="submit"
                disabled={propSaving}
                className="px-6 py-2.5 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] cursor-pointer"
              >
                {propSaving ? 'Saving...' : 'Save Property Listing'}
              </button>
            </form>
          )}

          <div className="bg-white border border-[#E6E2DA] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E6E2DA] bg-[#F8F7F4] text-xs uppercase tracking-wider text-[#252525]/60">
                  <th className="p-3.5">Property</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5 text-right">Price</th>
                  <th className="p-3.5">Availability</th>
                  <th className="p-3.5">Featured</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DF]">
                {overview.properties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-[#F8F7F4]/70">
                    <td className="p-3.5">
                      <p className="font-medium text-[#142B45]">{prop.title}</p>
                      <p className="text-xs text-[#252525]/60">
                        {prop.locality}, {prop.city}
                        {prop.isDemo ? ' · Sample Listing' : ''}
                      </p>
                    </td>
                    <td className="p-3.5 text-xs">{prop.category}</td>
                    <td className="p-3.5 text-right font-medium tabular-nums text-[#142B45]">
                      {formatCurrency(prop.price, prop.listingType)}
                    </td>
                    <td className="p-3.5">
                      <select
                        aria-label={`Change status for ${prop.title}`}
                        value={prop.status}
                        onChange={(e) =>
                          handleQuickPatchProperty(prop.id, {
                            status: e.target.value as PropertyStatus,
                          })
                        }
                        className="px-2 py-1 text-xs border border-[#D8D3C8] bg-white"
                      >
                        <option value="For Sale">For Sale</option>
                        <option value="For Rent">For Rent</option>
                        <option value="Sold">Sold</option>
                      </select>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickPatchProperty(prop.id, { featured: !prop.featured })
                        }
                        aria-label={`Toggle featured for ${prop.title}`}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs border cursor-pointer ${
                          prop.featured
                            ? 'bg-[#142B45] text-[#C5A46D] border-[#142B45]'
                            : 'bg-white text-[#252525]/65 border-[#D8D3C8]'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        <span>{prop.featured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>
                    <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditingProperty(prop)}
                        aria-label={`Edit ${prop.title}`}
                        className="inline-flex items-center p-1.5 text-[#142B45] hover:text-[#C5A46D] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProperty(prop.id)}
                        aria-label={`Delete ${prop.title}`}
                        className="inline-flex items-center p-1.5 text-red-700 hover:text-red-900 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: LEADS & SITE VISITS */}
      {overview && activeTab === 'leads' && (
        <div className="space-y-4">
          {overview.leads.length === 0 ? (
            <div className="bg-white border border-[#E6E2DA] p-10 text-center text-sm text-[#252525]/70">
              No enquiries or site visit requests have been submitted yet.
            </div>
          ) : (
            <div className="bg-white border border-[#E6E2DA] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E6E2DA] bg-[#F8F7F4] text-xs uppercase tracking-wider text-[#252525]/60">
                    <th className="p-3.5">Client</th>
                    <th className="p-3.5">Request & Property</th>
                    <th className="p-3.5">Budget / Date</th>
                    <th className="p-3.5">Message</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE8DF]">
                  {overview.leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="p-3.5">
                        <p className="font-medium text-[#142B45]">{lead.fullName}</p>
                        <p className="text-xs text-[#252525]/70">
                          {lead.email} · {lead.phone || 'N/A'}
                        </p>
                      </td>
                      <td className="p-3.5 text-xs">
                        <p className="font-medium text-[#142B45]">
                          {lead.requestType} ({lead.intent})
                        </p>
                        <p className="text-[#252525]/70">
                          {lead.interestedPropertyTitle || 'General Portfolio'}
                        </p>
                      </td>
                      <td className="p-3.5 text-xs tabular-nums">
                        <p>{lead.preferredBudget || '—'}</p>
                        {lead.preferredDate && <p className="text-[#C5A46D]">Visit: {lead.preferredDate}</p>}
                      </td>
                      <td className="p-3.5 text-xs max-w-xs text-[#252525]/80">
                        {lead.message || '—'}
                      </td>
                      <td className="p-3.5">
                        <select
                          aria-label={`Status for ${lead.fullName}`}
                          value={lead.status}
                          onChange={(e) => handleLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="px-2 py-1 text-xs border border-[#D8D3C8] bg-white"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="visit_scheduled">Visit Scheduled</option>
                          <option value="qualified">Qualified</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: OWNER PROPERTY SUBMISSIONS */}
      {overview && activeTab === 'submissions' && (
        <div className="space-y-4">
          {overview.submissions.length === 0 ? (
            <div className="bg-white border border-[#E6E2DA] p-10 text-center text-sm text-[#252525]/70">
              No owner property submissions waiting for review.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {overview.submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white border border-[#E6E2DA] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#252525]/65">
                      <span className="font-semibold text-[#142B45] uppercase">
                        {sub.reviewStatus}
                      </span>
                      <span>·</span>
                      <span>{sub.propertyType}</span>
                      <span>·</span>
                      <span className="tabular-nums">
                        ${sub.expectedPrice.toLocaleString('en-US')}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-[#142B45]">
                      {sub.propertyLocation}, {sub.city}
                    </h3>
                    <p className="text-xs text-[#252525]/75">
                      Owner: {sub.ownerName} · {sub.contactNumber} · {sub.email} ·{' '}
                      {sub.propertySizeSqFt.toLocaleString('en-US')} sq ft
                    </p>
                    {sub.description && (
                      <p className="text-xs text-[#252525]/70 pt-1 max-w-2xl">{sub.description}</p>
                    )}
                  </div>

                  {sub.reviewStatus === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleApproveSubmission(sub.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 text-[#C5A46D]" />
                        <span>Approve & Publish</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectSubmission(sub.id)}
                        className="px-4 py-2 text-xs font-medium border border-[#D8D3C8] text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: TESTIMONIALS & TEAM */}
      {overview && activeTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E6E2DA] p-6 space-y-5">
            <h2 className="font-serif text-2xl text-[#142B45]">Manage Testimonials</h2>
            <form onSubmit={handleAddTestimonial} className="space-y-3 pb-5 border-b border-[#ECE8DF]">
              <input
                type="text"
                required
                placeholder="Client Name"
                value={newTestName}
                onChange={(e) => setNewTestName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Role or City"
                  value={newTestRole}
                  onChange={(e) => setNewTestRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                />
                <input
                  type="text"
                  placeholder="Transaction Type"
                  value={newTestType}
                  onChange={(e) => setNewTestType(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Client quote..."
                value={newTestQuote}
                onChange={(e) => setNewTestQuote(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#142B45] text-white cursor-pointer"
              >
                Add Testimonial
              </button>
            </form>

            <div className="space-y-3">
              {overview.testimonials.map((t) => (
                <div key={t.id} className="p-4 bg-[#F8F7F4] border border-[#E6E2DA] flex justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#142B45]">
                      {t.clientName} · {t.transactionType}
                    </p>
                    <p className="text-xs text-[#252525]/75 mt-1">“{t.quote}”</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTestimonial(t.id)}
                    aria-label="Delete testimonial"
                    className="text-red-700 hover:text-red-900 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E6E2DA] p-6 space-y-5">
            <h2 className="font-serif text-2xl text-[#142B45]">Manage Team Members</h2>
            <form onSubmit={handleAddTeamMember} className="space-y-3 pb-5 border-b border-[#ECE8DF]">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Advisor Full Name"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                />
                <input
                  type="text"
                  required
                  placeholder="Title / Role"
                  value={newTeamRole}
                  onChange={(e) => setNewTeamRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
                />
              </div>
              <input
                type="text"
                placeholder="Specialty Area"
                value={newTeamSpec}
                onChange={(e) => setNewTeamSpec(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
              <textarea
                rows={2}
                placeholder="Brief biography..."
                value={newTeamBio}
                onChange={(e) => setNewTeamBio(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#142B45] text-white cursor-pointer"
              >
                Add Team Member
              </button>
            </form>

            <div className="space-y-3">
              {overview.teamMembers.map((m) => (
                <div key={m.id} className="p-4 bg-[#F8F7F4] border border-[#E6E2DA] flex justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#142B45]">{m.name}</p>
                    <p className="text-xs text-[#252525]/70">{m.role}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTeamMember(m.id)}
                    aria-label="Remove team member"
                    className="text-red-700 hover:text-red-900 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: WEBSITE CONTENT & SETTINGS */}
      {settingsForm && activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-[#E6E2DA] p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center gap-2 pb-4 border-b border-[#ECE8DF]">
            <Building2 className="w-5 h-5 text-[#C5A46D]" />
            <h2 className="font-serif text-2xl text-[#142B45]">
              Agency Identity, Contact & SEO Settings
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Agency Name</label>
              <input
                type="text"
                value={settingsForm.agencyName}
                onChange={(e) => setSettingsForm({ ...settingsForm, agencyName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Official Email</label>
              <input
                type="email"
                value={settingsForm.email}
                onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Phone Display</label>
              <input
                type="text"
                value={settingsForm.phoneDisplay}
                onChange={(e) => setSettingsForm({ ...settingsForm, phoneDisplay: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">WhatsApp Number (digits only)</label>
              <input
                type="text"
                value={settingsForm.whatsappNumber}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">Office Address</label>
              <input
                type="text"
                value={settingsForm.officeAddress}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, officeAddress: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">Hero Headline</label>
              <input
                type="text"
                value={settingsForm.heroHeadline}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">Hero Supporting Description</label>
              <textarea
                rows={2}
                value={settingsForm.heroSubheadline}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroSubheadline: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">
                Google Analytics 4 Measurement ID (Optional, e.g. G-XXXXXXXXXX)
              </label>
              <input
                type="text"
                value={settingsForm.gaMeasurementId}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, gaMeasurementId: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E] cursor-pointer"
          >
            Save Website Settings
          </button>
        </form>
      )}
    </div>
  );
}
