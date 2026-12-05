import fs from 'node:fs';
import path from 'node:path';
import type {
  Article,
  DatabaseState,
  Lead,
  NotificationLog,
  Property,
  PropertyCategory,
  SiteSettings,
  TeamMember,
  Testimonial,
} from '../src/types/realestate.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

export const GENERATED_IMAGES = {
  heroEstate: '/src/assets/images/hero_luxury_estate_1796461390258.jpg',
  penthouse: '/src/assets/images/property_penthouse_interior_1796461390554.jpg',
  coastalVilla: '/src/assets/images/property_coastal_villa_1796461391293.jpg',
  commercialTower: '/src/assets/images/property_commercial_tower_1796461391021.jpg',
  courtyardResidence: '/src/assets/images/property_courtyard_residence_1796461391513.jpg',
  agencyOffice: '/src/assets/images/about_agency_office_1796461392219.jpg',
};

function createInitialSettings(): SiteSettings {
  return {
    agencyName: 'Aurelia Estates',
    tagline: 'Private Real Estate Advisory & Architectural Brokerage',
    heroHeadline: 'Find a Place Where Your Future Begins.',
    heroSubheadline:
      'An independent real estate advisory curating architectural residences, private coastal estates, and institutional commercial assets across premier global neighborhoods.',
    officeAddress: '745 Fifth Avenue, Suite 1800, Midtown Manhattan, New York, NY 10151',
    city: 'New York',
    phoneDisplay: '+1 (212) 555-0184',
    phoneHref: '+12125550184',
    whatsappNumber: '12125550184',
    email: 'advisory@aureliaestates.example',
    businessHours: 'Mon – Sat: 9:00 AM – 6:30 PM EST · Private Sunday Viewings by Appointment',
    officeLat: 40.7634,
    officeLng: -73.9735,
    socialLinks: {
      linkedin: 'https://linkedin.com',
      instagram: 'https://instagram.com',
      youtube: 'https://youtube.com',
    },
    aboutOverview:
      'Aurelia Estates was established to serve discerning buyers, private families, and commercial occupiers who value architectural provenance, transparent market analysis, and discreet representation. Every mandate is guided by verified comparables, structural due diligence, and direct principal accountability.',
    mission:
      'To deliver evidence-based real estate representation that protects long-term capital while matching clients with properties of enduring architectural quality.',
    vision:
      'To set a disciplined standard for modern property advisory where digital clarity, accurate valuation, and personal service work in concert.',
    values: [
      {
        title: 'Fiduciary Discretion',
        description:
          'Client inquiries, financial thresholds, and off-market negotiations remain strictly confidential at every stage.',
      },
      {
        title: 'Architectural Rigor',
        description:
          'We evaluate light orientation, build materials, zoning longevity, and floor-plan efficiency beyond surface staging.',
      },
      {
        title: 'Verified Valuation',
        description:
          'Pricing guidance is anchored in documented neighborhood transactions and realistic rental yield projections.',
      },
      {
        title: 'End-to-End Stewardship',
        description:
          'From initial site tours through title review, financing coordination, and closing documentation, one senior advisor stays accountable.',
      },
    ],
    customStats: [
      {
        label: 'Active Sample Listings',
        value: '8',
        context: 'Clearly labeled demo portfolio',
      },
      {
        label: 'Coverage Categories',
        value: '8',
        context: 'Residential, luxury & commercial',
      },
      {
        label: 'Advisory Standard',
        value: '24h',
        context: 'Target response window for inquiries',
      },
    ],
    gaMeasurementId: '',
    demoNotice:
      'Sample Portfolio Notice: Listings, advisor profiles, and contact details shown below are configurable demo records ready to be replaced with your live agency inventory in the Admin Dashboard.',
  };
}

function createInitialProperties(): Property[] {
  const now = new Date('2026-11-28T10:00:00.000Z').toISOString();
  return [
    {
      id: 'prop-1',
      slug: 'horizon-crest-limestone-villa-malibu',
      title: 'Horizon Crest Limestone Villa',
      isDemo: true,
      featured: true,
      isNewListing: true,
      isProject: false,
      listingType: 'Buy',
      status: 'For Sale',
      category: 'Luxury Properties',
      price: 6850000,
      currency: 'USD',
      city: 'Los Angeles',
      locality: 'Malibu Bluffs',
      address: '24180 Pacific Coast Highway, Malibu, CA 90265',
      lat: 34.0342,
      lng: -118.7024,
      bedrooms: 5,
      bathrooms: 6,
      balconies: 3,
      parking: 4,
      builtUpAreaSqFt: 6420,
      carpetAreaSqFt: 5480,
      floorDetails: '2 Levels + Walk-out Garden Terrace',
      propertyAge: '2 Years (Completed 2024)',
      furnishing: 'Furnished',
      possessionStatus: 'Ready to Move',
      amenities: [
        'Private Pool',
        'Smart Home Automation',
        'Landscaped Terrace',
        'Wine Cellar',
        'EV Charging',
        'Security Surveillance',
      ],
      nearbyPlaces: {
        schools: ['Point Dume Marine Science School (8 min)', 'Pepperdine University (6 min)'],
        hospitals: ['UCLA Medical Center Santa Monica (22 min)'],
        markets: ['Malibu Country Mart (7 min)', 'Trancas Country Market (11 min)'],
        transport: ['Pacific Coast Hwy Access (1 min)', 'Santa Monica Airport (24 min)'],
      },
      description:
        'Positioned along a sheltered coastal ridge, Horizon Crest pairs honed limestone masonry with expansive low-iron glazing framing unobstructed Pacific views. Designed around an infinity-edge reflection pool, the residence features bespoke white oak millwork, a climate-controlled cellar, and seamless indoor-outdoor entertaining pavilions.',
      images: [
        GENERATED_IMAGES.heroEstate,
        GENERATED_IMAGES.coastalVilla,
        GENERATED_IMAGES.courtyardResidence,
      ],
      floorPlanSummary:
        'Ground level: Double-height great room, chef kitchen, formal dining loggia, guest suite, 4-car gallery garage. Upper level: Primary oceanfront wing with dual dressing rooms, 3 en-suite bedrooms, private study.',
      virtualTourUrl: 'https://aureliaestates.example/tours/horizon-crest',
      agentName: 'Eleanor Vance',
      agentTitle: 'Managing Partner · Coastal Estates',
      agentPhone: '+1 (212) 555-0184',
      agentEmail: 'advisory@aureliaestates.example',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prop-2',
      slug: 'sutton-skyline-duplex-penthouse-manhattan',
      title: 'Sutton Skyline Duplex Penthouse',
      isDemo: true,
      featured: true,
      isNewListing: false,
      isProject: false,
      listingType: 'Buy',
      status: 'For Sale',
      category: 'Apartments and Flats',
      price: 4950000,
      currency: 'USD',
      city: 'New York',
      locality: 'Midtown East',
      address: '430 East 57th Street, PH-B, New York, NY 10022',
      lat: 40.7581,
      lng: -73.9616,
      bedrooms: 4,
      bathrooms: 4,
      balconies: 2,
      parking: 2,
      builtUpAreaSqFt: 3840,
      carpetAreaSqFt: 3390,
      floorDetails: '34th & 35th Floors (Private Keyed Elevator)',
      propertyAge: '3 Years (Completed 2023)',
      furnishing: 'Semi-Furnished',
      possessionStatus: 'Ready to Move',
      amenities: [
        'Private Elevator',
        '24/7 Concierge',
        'Fitness Studio',
        'Covered Parking',
        'Smart Home Automation',
      ],
      nearbyPlaces: {
        schools: ['The Beekman School (6 min)', 'UN International School (12 min)'],
        hospitals: ['NewYork-Presbyterian / Weill Cornell (8 min)'],
        markets: ['Whole Foods Midtown East (4 min)', 'Fifth Avenue Flagships (10 min)'],
        transport: ['Lexington Ave / 59th St Subway (5 min)', 'FDR Drive Access (3 min)'],
      },
      description:
        'Occupying the top two floors of an architectural boutique tower, this light-filled duplex delivers panoramic southern and western skyline views through bronze-framed double-height windows. Anchored by a honed travertine hearth and walnut library paneling, it combines full-service privacy with gracious formal proportions.',
      images: [
        GENERATED_IMAGES.penthouse,
        GENERATED_IMAGES.agencyOffice,
        GENERATED_IMAGES.heroEstate,
      ],
      floorPlanSummary:
        'Lower level: Private elevator foyer, double-height living salon, travertine dining gallery, kitchen, 2 guest bedrooms. Upper mezzanine: Primary suite with skyline terrace, executive library, 4th bedroom.',
      agentName: 'Marcus Sterling',
      agentTitle: 'Senior Director · Manhattan Residences',
      agentPhone: '+1 (212) 555-0184',
      agentEmail: 'advisory@aureliaestates.example',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prop-3',
      slug: 'solstice-cantilevered-ocean-villa-miami',
      title: 'Solstice Cantilevered Ocean Villa',
      isDemo: true,
      featured: true,
      isNewListing: true,
      isProject: true,
      listingType: 'Buy',
      status: 'For Sale',
      category: 'Villas and Independent Houses',
      price: 5400000,
      currency: 'USD',
      city: 'Miami',
      locality: 'Coconut Grove',
      address: '3112 Bayshore Drive, Coconut Grove, FL 33133',
      lat: 25.7271,
      lng: -80.2389,
      bedrooms: 5,
      bathrooms: 5,
      balconies: 3,
      parking: 3,
      builtUpAreaSqFt: 5150,
      carpetAreaSqFt: 4520,
      floorDetails: '2 Stories + Rooftop Sunset Deck',
      propertyAge: 'New Launch (Under Construction)',
      furnishing: 'Unfurnished',
      possessionStatus: 'Under Construction',
      amenities: [
        'Private Pool',
        'Landscaped Terrace',
        'Covered Parking',
        'EV Charging',
        'Security Surveillance',
      ],
      nearbyPlaces: {
        schools: ['Ransom Everglades School (4 min)', 'Carrollton School (6 min)'],
        hospitals: ['Mercy Hospital (7 min)'],
        markets: ['CocoWalk Village (5 min)', 'Brickell City Centre (14 min)'],
        transport: ['Coconut Grove Metrorail (6 min)', 'Miami International Airport (20 min)'],
      },
      description:
        'Designed with deep cantilevered cedar soffits and coral-stone masonry to embrace bay breezes, Solstice represents a boutique collection of three custom waterfront villas in Coconut Grove. Completion scheduled with customizable stone and cabinetry selections.',
      images: [
        GENERATED_IMAGES.coastalVilla,
        GENERATED_IMAGES.courtyardResidence,
        GENERATED_IMAGES.heroEstate,
      ],
      floorPlanSummary:
        'Ground level: Breezeway courtyard, waterfront great room, summer kitchen, staff suite. Upper level: Cantilevered primary wing, 3 family bedrooms, library lounge.',
      agentName: 'Camila Mendoza',
      agentTitle: 'Partner · Waterfront Developments',
      agentPhone: '+1 (212) 555-0184',
      agentEmail: 'advisory@aureliaestates.example',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prop-4',
      slug: 'the-veridian-flagship-commercial-suite-boston',
      title: 'The Veridian Flagship Commercial Suite',
      isDemo: true,
      featured: false,
      isNewListing: true,
      isProject: true,
      listingType: 'Rent',
      status: 'For Rent',
      category: 'Office Spaces',
      price: 24500,
      currency: 'USD',
      city: 'Boston',
      locality: 'Back Bay',
      address: '210 Boylston Street, Floor 4, Boston, MA 02116',
      lat: 42.3519,
      lng: -71.0686,
      bedrooms: 0,
      bathrooms: 4,
      balconies: 1,
      parking: 8,
      builtUpAreaSqFt: 4800,
      carpetAreaSqFt: 4250,
      floorDetails: 'Entire 4th Floor · Direct Elevator Lobby',
      propertyAge: '1 Year (Completed 2025)',
      furnishing: 'Semi-Furnished',
      possessionStatus: 'Ready to Move',
      amenities: [
        '24/7 Concierge',
        'Private Elevator',
        'Covered Parking',
        'EV Charging',
        'Security Surveillance',
      ],
      nearbyPlaces: {
        schools: ['Boston Architectural College (5 min)'],
        hospitals: ['Massachusetts General Hospital (9 min)'],
        markets: ['Newbury Street Retail Corridor (2 min)', 'Prudential Center (6 min)'],
        transport: ['Arlington MBTA Station (1 min)', 'South Station Rail Hub (8 min)'],
      },
      description:
        'Full-floor Class-A boutique office suite inside The Veridian, featuring fluted limestone architecture, triple-glazed bronze curtain walls overlooking the Public Garden, private boardroom infrastructure, and acoustic executive suites.',
      images: [
        GENERATED_IMAGES.commercialTower,
        GENERATED_IMAGES.agencyOffice,
      ],
      floorPlanSummary:
        'Reception gallery, 16-seat architectural boardroom, 6 partner offices, open collaborative studio for 24 workstations, executive pantry and wellness room.',
      agentName: 'Marcus Sterling',
      agentTitle: 'Senior Director · Commercial Advisory',
      agentPhone: '+1 (212) 555-0184',
      agentEmail: 'advisory@aureliaestates.example',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prop-5',
      slug: 'olive-grove-travertine-courtyard-home-scottsdale',
      title: 'Olive Grove Courtyard Residence',
      isDemo: true,
      featured: true,
      isNewListing: false,
      isProject: false,
      listingType: 'Buy',
      status: 'For Sale',
      category: 'Residential Properties',
      price: 3250000,
      currency: 'USD',
      city: 'Scottsdale',
      locality: 'Paradise Valley',
      address: '6140 North Mockingbird Lane, Paradise Valley, AZ 85253',
      lat: 33.5262,
      lng: -111.9437,
      bedrooms: 4,
      bathrooms: 4,
      balconies: 1,
      parking: 3,
      builtUpAreaSqFt: 4180,
      carpetAreaSqFt: 3720,
      floorDetails: 'Single-Level Courtyard Pavilion',
      propertyAge: '4 Years (Completed 2022)',
      furnishing: 'Furnished',
      possessionStatus: 'Ready to Move',
      amenities: [
        'Private Pool',
        'Landscaped Terrace',
        'Covered Parking',
        'Smart Home Automation',
        'Wine Cellar',
      ],
      nearbyPlaces: {
        schools: ['Phoenix Country Day School (5 min)'],
        hospitals: ['HonorHealth Scottsdale Osborn (8 min)'],
        markets: ['Scottsdale Fashion Square (7 min)'],
        transport: ['Phoenix Sky Harbor Intl Airport (17 min)'],
      },
      description:
        'Single-level desert modernism organized around a tranquil stone reflection courtyard and mature olive tree. Designed for quiet privacy, every room opens through pocket glass sliders to shaded travertine loggias.',
      images: [
        GENERATED_IMAGES.courtyardResidence,
        GENERATED_IMAGES.heroEstate,
        GENERATED_IMAGES.coastalVilla,
      ],
      floorPlanSummary:
        'Single-story U-shaped plan separating the primary sanctuary wing from three guest suites, centered by a 40-foot reflection courtyard.',
      agentName: 'Eleanor Vance',
      agentTitle: 'Managing Partner · Architectural Estates',
      agentPhone: '+1 (212) 555-0184',
      agentEmail: 'advisory@aureliaestates.example',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prop-6',
      slug: 'madison-atelier-flagship-retail-new-york',
      title: 'Madison Gallery & Retail Flagship',
      isDemo: true,
      featured: false,
      isNewListing: false,
      isProject: false,
      listingType: 'Rent',
      status: 'For Rent',
      category: 'Shops and Retail Spaces',
      price: 18500,
      currency: 'USD',
      city: 'New York',
      locality: 'Upper East Side',
      address: '822 Madison Avenue, Ground & Mezzanine, New York, NY 10065',
      lat: 40.7695,
      lng: -73.9672,
      bedrooms: 0,
      bathrooms: 2,
      balconies: 0,
      parking: 0,
      builtUpAreaSqFt: 2650,
      carpetAreaSqFt: 2400,
      floorDetails: 'Ground Level + Double-Height Mezzanine',
      propertyAge: 'Restored Pre-War Landmark',
      furnishing: 'Semi-Furnished',
      possessionStatus: 'Ready to Move',
      amenities: ['Security Surveillance', '24/7 Concierge', 'Smart Home Automation'],
      nearbyPlaces: {
        schools: ['Hunter College (4 min)'],
        hospitals: ['Lenox Hill Hospital (6 min)'],
        markets: ['Madison Avenue Luxury Corridor (On-site)'],
        transport: ['68th St – Hunter College Subway (3 min)'],
      },
      description:
        'Turnkey gallery and flagship retail space featuring 15-foot limestone frontage, museum-grade architectural track lighting, travertine display plinths, and an upper private client consultation mezzanine.',
      images: [
        GENERATED_IMAGES.agencyOffice,
        GENERATED_IMAGES.commercialTower,
      ],
      floorPlanSummary:
        '1,750 sq ft ground retail salon with 24 feet of Madison Avenue frontage plus 900 sq ft private consultation mezzanine and rear storage.',
      agentName: 'Marcus Sterling',
      agentTitle: 'Senior Director · Commercial Advisory',
      agentPhone: '+1 (212) 555-0184',
      agentEmail: 'advisory@aureliaestates.example',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prop-7',
      slug: 'meridian-executive-residence-lease-chicago',
      title: 'Meridian Lakefront Residence',
      isDemo: true,
      featured: false,
      isNewListing: true,
      isProject: false,
      listingType: 'Rent',
      status: 'For Rent',
      category: 'Residential Properties',
      price: 11800,
      currency: 'USD',
      city: 'Chicago',
      locality: 'Gold Coast',
      address: '1320 North Astor Street, Residence 18A, Chicago, IL 60610',
      lat: 41.9064,
      lng: -87.6279,
      bedrooms: 3,
      bathrooms: 3,
      balconies: 1,
      parking: 2,
      builtUpAreaSqFt: 2950,
      carpetAreaSqFt: 2680,
      floorDetails: '18th Floor · Half-Floor Residence',
      propertyAge: '5 Years (Completed 2021)',
      furnishing: 'Furnished',
      possessionStatus: 'Ready to Move',
      amenities: ['24/7 Concierge', 'Fitness Studio', 'Covered Parking', 'Private Elevator'],
      nearbyPlaces: {
        schools: ['Latin School of Chicago (4 min)'],
        hospitals: ['Northwestern Memorial Hospital (8 min)'],
        markets: ['Oak Street Boutiques (5 min)'],
        transport: ['Clark/Division Red Line (6 min)'],
      },
      description:
        'Available for executive annual lease, this furnished half-floor Gold Coast residence overlooks Lincoln Park and Lake Michigan with bespoke walnut cabinetry, a chef pantry kitchen, and private elevator landing.',
      images: [
        GENERATED_IMAGES.penthouse,
        GENERATED_IMAGES.courtyardResidence,
      ],
      agentName: 'Camila Mendoza',
      agentTitle: 'Partner · Private Leasing',
      agentPhone: '+1 (212) 555-0184',
      agentEmail: 'advisory@aureliaestates.example',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prop-8',
      slug: 'belvedere-ridge-architectural-land-parcel-aspen',
      title: 'Belvedere Ridge Approved Land Parcel',
      isDemo: true,
      featured: false,
      isNewListing: false,
      isProject: true,
      listingType: 'Buy',
      status: 'For Sale',
      category: 'Plots and Land',
      price: 2900000,
      currency: 'USD',
      city: 'Aspen',
      locality: 'Red Mountain',
      address: 'Lot 14 Willoughby Way, Red Mountain, Aspen, CO 81611',
      lat: 39.2016,
      lng: -106.8205,
      bedrooms: 0,
      bathrooms: 0,
      balconies: 0,
      parking: 0,
      builtUpAreaSqFt: 42500,
      carpetAreaSqFt: 42500,
      floorDetails: '0.98 Acre · Approved 6,500 Sq Ft Envelope',
      propertyAge: 'Entitled Development Parcel',
      furnishing: 'Unfurnished',
      possessionStatus: 'Ready to Move',
      amenities: ['Landscaped Terrace', 'Security Surveillance'],
      nearbyPlaces: {
        schools: ['Aspen Country Day School (9 min)'],
        hospitals: ['Aspen Valley Hospital (10 min)'],
        markets: ['Downtown Aspen Core (5 min)'],
        transport: ['Aspen-Pitkin County Airport (12 min)'],
      },
      description:
        'Rare south-facing alpine development parcel with completed geotechnical survey, municipal water taps, and architectural massing approval for a 6,500 sq ft private residence.',
      images: [
        GENERATED_IMAGES.courtyardResidence,
        GENERATED_IMAGES.commercialTower,
      ],
      agentName: 'Eleanor Vance',
      agentTitle: 'Managing Partner · Land & Developments',
      agentPhone: '+1 (212) 555-0184',
      agentEmail: 'advisory@aureliaestates.example',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function createInitialTestimonials(): Testimonial[] {
  return [
    {
      id: 'test-1',
      clientName: 'Jonathan & Claire Sterling',
      roleOrLocation: 'Private Residence Buyers · Sample Review',
      transactionType: 'Residential Acquisition',
      quote:
        'Aurelia Estates structured a discreet off-market tour schedule and delivered thorough comparable data before we submitted our offer. Every closing milestone moved with calm precision.',
      isDemo: true,
      createdAt: '2026-10-12T00:00:00.000Z',
    },
    {
      id: 'test-2',
      clientName: 'Dr. Aris Thorne',
      roleOrLocation: 'Managing Director, Thorne Capital · Sample Review',
      transactionType: 'Commercial Lease Advisory',
      quote:
        'Their commercial team negotiated tenant improvement allowances and lease flexibility we would not have secured independently. Their diligence saved us months of review.',
      isDemo: true,
      createdAt: '2026-10-28T00:00:00.000Z',
    },
    {
      id: 'test-3',
      clientName: 'Nadia Al-Mansoor',
      roleOrLocation: 'Property Owner · Sample Review',
      transactionType: 'Exclusive Sale Representation',
      quote:
        'From architectural photography to qualifying prospective buyers prior to private viewings, the advisory handled our residence sale with genuine professionalism.',
      isDemo: true,
      createdAt: '2026-11-05T00:00:00.000Z',
    },
  ];
}

function createInitialTeam(): TeamMember[] {
  return [
    {
      id: 'team-1',
      name: 'Eleanor Vance',
      role: 'Managing Partner & Principal Broker',
      specialty: 'Architectural Villas & Private Estates',
      bio: 'Leads private client acquisitions and architectural estate mandates, focusing on zoning diligence and long-term asset preservation.',
      email: 'advisory@aureliaestates.example',
      phone: '+1 (212) 555-0184',
      initials: 'EV',
      isDemo: true,
    },
    {
      id: 'team-2',
      name: 'Marcus Sterling',
      role: 'Senior Director, Commercial & Urban Assets',
      specialty: 'Class-A Offices, Retail Flagships & Penthouses',
      bio: 'Advises institutional tenants, boutique funds, and private owners on commercial leasing, yield optimization, and urban penthouses.',
      email: 'advisory@aureliaestates.example',
      phone: '+1 (212) 555-0184',
      initials: 'MS',
      isDemo: true,
    },
    {
      id: 'team-3',
      name: 'Camila Mendoza',
      role: 'Director of Developments & Waterfront Advisory',
      specialty: 'New Residential Projects & Coastal Homes',
      bio: 'Oversees developer partnerships, pre-construction advisory, and international buyer relocation services.',
      email: 'advisory@aureliaestates.example',
      phone: '+1 (212) 555-0184',
      initials: 'CM',
      isDemo: true,
    },
  ];
}

function createInitialArticles(): Article[] {
  return [
    {
      id: 'art-1',
      slug: 'evaluating-architectural-light-and-orientation',
      title: 'Evaluating Architectural Light, Orientation, and Spatial Longevity',
      category: 'Buyer Advisory',
      publishedDate: 'November 2026',
      readTime: '5 min read',
      excerpt:
        'Why solar orientation, ceiling-to-glazing ratios, and flexible floor plates protect residential resale value more reliably than trend-driven finishes.',
      content: [
        'When assessing a luxury residence, surface finishes can be updated within months, whereas orientation, structural ceiling height, and daylight penetration are permanent architectural attributes.',
        'South- and west-facing primary living spaces command sustained buyer demand across urban apartments and coastal villas alike, lowering winter lighting loads while amplifying perceived volume.',
        'During private viewings, our advisors measure carpet-to-built-up efficiency ratios alongside mechanical room acoustics and elevator core privacy so buyers evaluate enduring livability.',
      ],
    },
    {
      id: 'art-2',
      slug: 'commercial-leasing-checklist-for-growing-firms',
      title: 'Commercial Leasing Checklist: Balancing Lease Flexibility and Build-Out Value',
      category: 'Commercial Strategy',
      publishedDate: 'October 2026',
      readTime: '4 min read',
      excerpt:
        'Key clauses executives should examine before signing multi-year Class-A office or flagship retail leases.',
      content: [
        'Headline rent per square foot rarely tells the complete economic story of a commercial lease. Escalation caps, sublease rights, and tenant improvement allowances often represent 15% to 25% of total occupancy cost.',
        'Before committing to a space, review building HVAC operating hours, fiber redundancy, and expansion options on adjacent suites to support five-year headcount shifts.',
      ],
    },
    {
      id: 'art-3',
      slug: 'preparing-a-private-residence-for-valuation',
      title: 'Preparing a Private Residence for Accurate Market Valuation',
      category: 'Seller Guide',
      publishedDate: 'October 2026',
      readTime: '4 min read',
      excerpt:
        'A structured pre-listing audit covering architectural documentation, maintenance records, and pricing discipline.',
      content: [
        'Properties backed by complete floor plans, updated structural surveys, and clear renovation permits achieve faster buyer underwriting and cleaner closing timelines.',
        'Rather than pricing solely on aspiration, pairing recent closed comparables with active neighborhood inventory creates realistic momentum during the critical first thirty days on market.',
      ],
    },
  ];
}

function createInitialDatabase(): DatabaseState {
  return {
    properties: createInitialProperties(),
    leads: [],
    submissions: [],
    testimonials: createInitialTestimonials(),
    teamMembers: createInitialTeam(),
    articles: createInitialArticles(),
    settings: createInitialSettings(),
    notificationLogs: [],
    adminCredentialHash: null,
  };
}

let cachedState: DatabaseState | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function getDatabase(): DatabaseState {
  if (cachedState) return cachedState;
  ensureDirectories();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseState>;
      const initial = createInitialDatabase();
      cachedState = {
        ...initial,
        ...parsed,
        settings: { ...initial.settings, ...(parsed.settings ?? {}) },
      };
      return cachedState;
    } catch (err) {
      console.error('Failed to read store.json, initializing fresh database:', err);
    }
  }
  const fresh = createInitialDatabase();
  cachedState = fresh;
  fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), 'utf8');
  return cachedState;
}

export async function mutateDatabase<T>(mutator: (db: DatabaseState) => T | Promise<T>): Promise<T> {
  let result!: T;
  const operation = writeQueue.then(async () => {
    const db = getDatabase();
    result = await mutator(db);
    ensureDirectories();
    const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  });
  writeQueue = operation.catch((err) => {
    console.error('Database write failed:', err);
  });
  await operation;
  return result;
}

export interface PropertyFilterParams {
  q?: string;
  city?: string;
  locality?: string;
  listingType?: string;
  status?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  minArea?: number;
  maxArea?: number;
  furnishing?: string;
  possessionStatus?: string;
  amenities?: string[];
  featured?: boolean;
  isNewListing?: boolean;
  isProject?: boolean;
  sort?: string;
}

export function filterProperties(properties: Property[], params: PropertyFilterParams): Property[] {
  const filtered = properties.filter((prop) => {
    if (params.featured !== undefined && prop.featured !== params.featured) return false;
    if (params.isNewListing !== undefined && prop.isNewListing !== params.isNewListing) return false;
    if (params.isProject !== undefined && prop.isProject !== params.isProject) return false;

    if (params.listingType && params.listingType !== 'All') {
      if (prop.listingType.toLowerCase() !== params.listingType.toLowerCase()) return false;
    }
    if (params.status && params.status !== 'All') {
      if (prop.status.toLowerCase() !== params.status.toLowerCase()) return false;
    }
    if (params.category && params.category !== 'All') {
      if (prop.category.toLowerCase() !== params.category.toLowerCase()) return false;
    }
    if (params.city && params.city !== 'All') {
      const cityMatch =
        prop.city.toLowerCase().includes(params.city.toLowerCase()) ||
        prop.locality.toLowerCase().includes(params.city.toLowerCase());
      if (!cityMatch) return false;
    }
    if (params.locality && params.locality.trim() !== '') {
      if (!prop.locality.toLowerCase().includes(params.locality.trim().toLowerCase())) return false;
    }
    if (params.minPrice !== undefined && !Number.isNaN(params.minPrice) && prop.price < params.minPrice) {
      return false;
    }
    if (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice) && prop.price > params.maxPrice) {
      return false;
    }
    if (params.bedrooms !== undefined && !Number.isNaN(params.bedrooms) && params.bedrooms > 0) {
      if (prop.bedrooms < params.bedrooms) return false;
    }
    if (params.bathrooms !== undefined && !Number.isNaN(params.bathrooms) && params.bathrooms > 0) {
      if (prop.bathrooms < params.bathrooms) return false;
    }
    if (params.minArea !== undefined && !Number.isNaN(params.minArea) && prop.builtUpAreaSqFt < params.minArea) {
      return false;
    }
    if (params.maxArea !== undefined && !Number.isNaN(params.maxArea) && prop.builtUpAreaSqFt > params.maxArea) {
      return false;
    }
    if (params.furnishing && params.furnishing !== 'All') {
      if (prop.furnishing.toLowerCase() !== params.furnishing.toLowerCase()) return false;
    }
    if (params.possessionStatus && params.possessionStatus !== 'All') {
      if (prop.possessionStatus.toLowerCase() !== params.possessionStatus.toLowerCase()) return false;
    }
    if (params.amenities && params.amenities.length > 0) {
      const lowerPropAmenities = prop.amenities.map((a) => a.toLowerCase());
      const hasAll = params.amenities.every((reqAmenity) =>
        lowerPropAmenities.includes(reqAmenity.toLowerCase())
      );
      if (!hasAll) return false;
    }
    if (params.q && params.q.trim() !== '') {
      const q = params.q.trim().toLowerCase();
      const haystack = `${prop.title} ${prop.city} ${prop.locality} ${prop.address} ${prop.category} ${prop.description}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (params.sort) {
    case 'price_asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'area_desc':
      sorted.sort((a, b) => b.builtUpAreaSqFt - a.builtUpAreaSqFt);
      break;
    case 'newest':
    default:
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
  }
  return sorted;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72);
}

export async function dispatchLeadNotification(
  lead: Lead,
  settings: SiteSettings
): Promise<NotificationLog> {
  const webhookUrl = process.env.LEAD_WEBHOOK_URL?.trim();
  const summary = `${lead.requestType} from ${lead.fullName} (${lead.email} / ${lead.phone})${
    lead.interestedPropertyTitle ? ` regarding ${lead.interestedPropertyTitle}` : ''
  }`;

  if (webhookUrl && (webhookUrl.startsWith('https://') || webhookUrl.startsWith('http://'))) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'real_estate_lead_created',
          agencyEmail: settings.email,
          lead,
        }),
      });
      if (response.ok) {
        return {
          id: `notif-${Date.now()}`,
          leadId: lead.id,
          channel: 'webhook',
          recipient: settings.email,
          summary,
          delivered: true,
          createdAt: new Date().toISOString(),
        };
      }
      console.warn(`Lead webhook responded with HTTP ${response.status}`);
    } catch (err) {
      console.error('Lead webhook dispatch error:', err);
    }
  }

  console.info(`[LEAD NOTIFICATION -> ${settings.email}] ${summary}`);
  return {
    id: `notif-${Date.now()}`,
    leadId: lead.id,
    channel: 'server_log',
    recipient: settings.email,
    summary,
    delivered: true,
    createdAt: new Date().toISOString(),
  };
}

export const VALID_CATEGORIES = new Set<PropertyCategory>([
  'Residential Properties',
  'Commercial Properties',
  'Apartments and Flats',
  'Villas and Independent Houses',
  'Plots and Land',
  'Office Spaces',
  'Shops and Retail Spaces',
  'Luxury Properties',
]);
