export type PropertyCategory =
  | 'Residential Properties'
  | 'Commercial Properties'
  | 'Apartments and Flats'
  | 'Villas and Independent Houses'
  | 'Plots and Land'
  | 'Office Spaces'
  | 'Shops and Retail Spaces'
  | 'Luxury Properties';

export type PropertyStatus = 'For Sale' | 'For Rent' | 'Sold';
export type ListingType = 'Buy' | 'Rent';
export type FurnishingType = 'Furnished' | 'Semi-Furnished' | 'Unfurnished';
export type PossessionStatus = 'Ready to Move' | 'Under Construction';

export interface NearbyPlaces {
  schools: string[];
  hospitals: string[];
  markets: string[];
  transport: string[];
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  isDemo: boolean;
  featured: boolean;
  isNewListing: boolean;
  isProject: boolean;
  listingType: ListingType;
  status: PropertyStatus;
  category: PropertyCategory;
  price: number;
  currency: string;
  city: string;
  locality: string;
  address: string;
  lat: number;
  lng: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  parking: number;
  builtUpAreaSqFt: number;
  carpetAreaSqFt: number;
  floorDetails: string;
  propertyAge: string;
  furnishing: FurnishingType;
  possessionStatus: PossessionStatus;
  amenities: string[];
  nearbyPlaces: NearbyPlaces;
  description: string;
  images: string[];
  floorPlanSummary?: string;
  virtualTourUrl?: string;
  agentName: string;
  agentTitle: string;
  agentPhone: string;
  agentEmail: string;
  createdAt: string;
  updatedAt: string;
}

export type LeadRequestType =
  | 'Property Enquiry'
  | 'Site Visit'
  | 'Callback Request'
  | 'Consultation'
  | 'General Contact'
  | 'Newsletter';

export type LeadStatus = 'new' | 'contacted' | 'visit_scheduled' | 'qualified' | 'closed';

export interface Lead {
  id: string;
  requestType: LeadRequestType;
  fullName: string;
  phone: string;
  email: string;
  interestedPropertyId?: string;
  interestedPropertyTitle?: string;
  intent: 'Buying' | 'Renting' | 'Selling' | 'Advisory';
  preferredBudget?: string;
  preferredDate?: string;
  message: string;
  status: LeadStatus;
  emailNotificationStatus: 'sent_webhook' | 'logged_local' | 'failed';
  createdAt: string;
}

export interface PropertySubmission {
  id: string;
  ownerName: string;
  contactNumber: string;
  email: string;
  propertyLocation: string;
  city: string;
  propertyType: PropertyCategory;
  listingType: ListingType;
  expectedPrice: number;
  propertySizeSqFt: number;
  bedrooms: number;
  description: string;
  images: string[];
  reviewStatus: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  roleOrLocation: string;
  transactionType: string;
  quote: string;
  isDemo: boolean;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  email: string;
  phone: string;
  initials: string;
  isDemo: boolean;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  publishedDate: string;
  readTime: string;
  excerpt: string;
  content: string[];
}

export interface SiteSettings {
  agencyName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  officeAddress: string;
  city: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  email: string;
  businessHours: string;
  officeLat: number;
  officeLng: number;
  socialLinks: {
    linkedin: string;
    instagram: string;
    youtube: string;
  };
  aboutOverview: string;
  mission: string;
  vision: string;
  values: { title: string; description: string }[];
  customStats: { label: string; value: string; context: string }[];
  gaMeasurementId: string;
  demoNotice: string;
}

export interface NotificationLog {
  id: string;
  leadId: string;
  channel: 'webhook' | 'server_log';
  recipient: string;
  summary: string;
  delivered: boolean;
  createdAt: string;
}

export interface DatabaseState {
  properties: Property[];
  leads: Lead[];
  submissions: PropertySubmission[];
  testimonials: Testimonial[];
  teamMembers: TeamMember[];
  articles: Article[];
  settings: SiteSettings;
  notificationLogs: NotificationLog[];
  adminCredentialHash: string | null;
}

export const PROPERTY_CATEGORIES: PropertyCategory[] = [
  'Residential Properties',
  'Commercial Properties',
  'Apartments and Flats',
  'Villas and Independent Houses',
  'Plots and Land',
  'Office Spaces',
  'Shops and Retail Spaces',
  'Luxury Properties',
];

export const COMMON_AMENITIES: string[] = [
  'Private Pool',
  '24/7 Concierge',
  'Covered Parking',
  'Fitness Studio',
  'Private Elevator',
  'Landscaped Terrace',
  'Smart Home Automation',
  'EV Charging',
  'Security Surveillance',
  'Wine Cellar',
];
