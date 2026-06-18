export type DiscoveryRequest = {
  town: string;
  niche: string;
  count: number;
};

export type DiscoveredAudit = {
  hasWebsite: boolean;
  contactForm: boolean;
  bookingSystem: boolean;
  testimonials: boolean;
  reviewSection: boolean;
  chatWidget: boolean;
  mobileFriendly: boolean;
  opportunityNotes: string;
};

export type DiscoveredBusiness = {
  businessName: string;
  niche: string;
  town: string;
  phone: string;
  email: string;
  website: string | null;
  address: string;
  googleRating: number;
  reviewCount: number;
  ownerName: string;
  opportunityScore: number;
  notes: string;
  audit: DiscoveredAudit;
};

/**
 * A discovery provider turns a town/niche/count request into candidate
 * businesses with a pre-filled website audit. The mock provider ships today;
 * a Google Places provider can be added without touching the API route, the
 * Discovery page, or the import pipeline.
 */
export interface DiscoveryProvider {
  readonly id: string;
  readonly label: string;
  /** Whether the provider has everything it needs (e.g. an API key) to run. */
  isConfigured(): boolean;
  discover(request: DiscoveryRequest): Promise<DiscoveredBusiness[]>;
}
