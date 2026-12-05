import { CheckCircle2, PhoneCall } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { Lead, LeadRequestType } from '../types/realestate.ts';

interface LeadFormProps {
  requestType?: LeadRequestType;
  propertyId?: string;
  propertyTitle?: string;
  defaultIntent?: 'Buying' | 'Renting' | 'Selling' | 'Advisory';
  heading?: string;
  subheading?: string;
  submitLabel?: string;
}

export function LeadForm({
  requestType = 'Property Enquiry',
  propertyId,
  propertyTitle,
  defaultIntent = 'Buying',
  heading = 'Speak With an Advisor',
  subheading = 'All inquiries are handled directly by a senior brokerage specialist within one business day.',
  submitLabel = 'Submit Enquiry',
}: LeadFormProps) {
  const { properties, settings, trackInquiry } = useApp();

  const [activeType, setActiveType] = useState<LeadRequestType>(requestType);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedPropertyTitle, setSelectedPropertyTitle] = useState(propertyTitle || '');
  const [intent, setIntent] = useState<'Buying' | 'Renting' | 'Selling' | 'Advisory'>(defaultIntent);
  const [preferredBudget, setPreferredBudget] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedLead, setSubmittedLead] = useState<Lead | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Please provide your full name.');
      return;
    }
    if (phone.replace(/[^\d]/g, '').length < 7) {
      setErrorMsg('Please enter a valid contact phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const matchedProp = properties.find(
        (p) => p.title === selectedPropertyTitle || p.id === propertyId
      );

      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType: activeType,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          interestedPropertyId: matchedProp?.id || propertyId,
          interestedPropertyTitle: selectedPropertyTitle || propertyTitle || undefined,
          intent,
          preferredBudget: preferredBudget.trim() || undefined,
          preferredDate: preferredDate || undefined,
          message: message.trim(),
          website: honeypot,
        }),
      });

      const data = (await response.json()) as { lead?: Lead; error?: string };
      if (!response.ok || !data.lead) {
        throw new Error(data.error || 'Submission could not be saved.');
      }

      trackInquiry(data.lead);
      setSubmittedLead(data.lead);
      setFullName('');
      setPhone('');
      setEmail('');
      setPreferredBudget('');
      setPreferredDate('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit your enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedLead) {
    return (
      <div className="bg-white border border-[#E6E2DA] p-6 sm:p-8">
        <div className="flex items-start gap-3 text-[#142B45]">
          <CheckCircle2 className="w-6 h-6 text-[#C5A46D] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-serif text-2xl text-[#142B45]">Enquiry Confirmed</h3>
            <p className="text-sm text-[#252525]/80 mt-2">
              Thank you, {submittedLead.fullName}. Your {submittedLead.requestType.toLowerCase()} has
              been recorded under reference{' '}
              <span className="font-mono font-medium text-[#142B45]">{submittedLead.id}</span>.
            </p>
            <p className="text-xs text-[#252525]/65 mt-2">
              Need immediate assistance? Call {settings?.phoneDisplay || '+1 (212) 555-0184'} or
              connect via WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => setSubmittedLead(null)}
              className="mt-5 px-4 py-2 text-xs font-medium border border-[#142B45] text-[#142B45] hover:bg-[#142B45] hover:text-white transition-colors cursor-pointer"
            >
              Send Another Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  const whatsappUrl = `https://wa.me/${(settings?.whatsappNumber || '12125550184').replace(
    /[^\d]/g,
    ''
  )}?text=${encodeURIComponent(
    selectedPropertyTitle
      ? `Hello ${settings?.agencyName || 'Aurelia Estates'}, I would like information regarding ${selectedPropertyTitle}.`
      : `Hello ${settings?.agencyName || 'Aurelia Estates'}, I would like to speak with a property advisor.`
  )}`;

  return (
    <div className="bg-white border border-[#E6E2DA] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECE8DF]">
        <div>
          <h3 className="font-serif text-2xl text-[#142B45]">{heading}</h3>
          <p className="text-sm text-[#252525]/70 mt-1">{subheading}</p>
        </div>
      </div>

      {/* Request Mode Switcher */}
      <div className="flex flex-wrap gap-1.5 mt-5 p-1 bg-[#F8F7F4] border border-[#E6E2DA]">
        {(
          ['Property Enquiry', 'Site Visit', 'Callback Request', 'Consultation'] as LeadRequestType[]
        ).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setActiveType(mode)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeType === mode
                ? 'bg-[#142B45] text-white'
                : 'text-[#252525]/75 hover:text-[#142B45]'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        {/* Honeypot anti-spam field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="lead-website">Website</label>
          <input
            id="lead-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lead-name" className="block text-xs font-medium text-[#252525] mb-1">
              Full Name *
            </label>
            <input
              id="lead-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Elena Rostova"
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
            />
          </div>

          <div>
            <label htmlFor="lead-phone" className="block text-xs font-medium text-[#252525] mb-1">
              Phone Number *
            </label>
            <input
              id="lead-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (212) 555-0190"
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lead-email" className="block text-xs font-medium text-[#252525] mb-1">
              Email Address *
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
            />
          </div>

          <div>
            <label htmlFor="lead-intent" className="block text-xs font-medium text-[#252525] mb-1">
              Transaction Intent
            </label>
            <select
              id="lead-intent"
              value={intent}
              onChange={(e) =>
                setIntent(e.target.value as 'Buying' | 'Renting' | 'Selling' | 'Advisory')
              }
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
            >
              <option value="Buying">Buying</option>
              <option value="Renting">Renting</option>
              <option value="Selling">Selling</option>
              <option value="Advisory">Investment / Advisory</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lead-property" className="block text-xs font-medium text-[#252525] mb-1">
              Interested Property
            </label>
            <select
              id="lead-property"
              value={selectedPropertyTitle}
              onChange={(e) => setSelectedPropertyTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
            >
              <option value="">General Portfolio / Multiple Properties</option>
              {properties.map((p) => (
                <option key={p.id} value={p.title}>
                  {p.title} ({p.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lead-budget" className="block text-xs font-medium text-[#252525] mb-1">
              Preferred Budget
            </label>
            <input
              id="lead-budget"
              type="text"
              value={preferredBudget}
              onChange={(e) => setPreferredBudget(e.target.value)}
              placeholder="e.g. $2M – $5M or $15k/mo"
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
            />
          </div>
        </div>

        {activeType === 'Site Visit' && (
          <div>
            <label htmlFor="lead-date" className="block text-xs font-medium text-[#252525] mb-1">
              Preferred Viewing Date
            </label>
            <input
              id="lead-date"
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
            />
          </div>
        )}

        <div>
          <label htmlFor="lead-message" className="block text-xs font-medium text-[#252525] mb-1">
            Message & Requirements
          </label>
          <textarea
            id="lead-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your timeline, neighborhood preferences, or specific questions..."
            className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] focus:outline-none focus:border-[#142B45]"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 text-xs text-red-800 bg-red-50 border border-red-200"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 text-xs font-medium tracking-wide bg-[#142B45] text-white hover:bg-[#1D3B5E] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Sending...' : activeType === 'Site Visit' ? 'Schedule Site Visit' : submitLabel}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-3 text-xs font-medium border border-[#142B45] text-[#142B45] hover:bg-[#142B45]/5 transition-colors whitespace-nowrap"
          >
            WhatsApp Enquiry
          </a>

          <a
            href={`tel:${settings?.phoneHref || '+12125550184'}`}
            className="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-medium text-[#142B45] hover:text-[#C5A46D]"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call Advisor</span>
          </a>
        </div>
      </form>
    </div>
  );
}
