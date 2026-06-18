import { calculateOpportunityScore, generateOpportunityNotes } from "../scoring";
import { DiscoveredBusiness, DiscoveryProvider, DiscoveryRequest } from "./types";

const prefixes = ["Northside", "Local", "Craft", "Premier", "Townline", "Harbor", "Valley", "Pro", "Trusted", "Modern"];

/**
 * Deterministic mock provider. Generates plausible local businesses with a
 * spread of audit gaps so the Discovery and scoring flows can be exercised
 * before a live data source is connected.
 */
export class MockDiscoveryProvider implements DiscoveryProvider {
  readonly id = "mock";
  readonly label = "Mock Data";

  isConfigured() {
    return true;
  }

  async discover({ town, niche, count }: DiscoveryRequest): Promise<DiscoveredBusiness[]> {
    return Array.from({ length: count }, (_, index) => {
      const hasWebsite = index % 5 !== 1;
      const audit = {
        hasWebsite,
        contactForm: hasWebsite && index % 3 !== 1,
        bookingSystem: hasWebsite && index % 4 === 0,
        testimonials: hasWebsite && index % 2 === 0,
        reviewSection: hasWebsite && index % 3 === 0,
        chatWidget: hasWebsite && index % 7 === 0,
        mobileFriendly: hasWebsite && index % 4 !== 2
      };
      const reviewCount = 6 + index * 9;
      const googleRating = Number((3.7 + (index % 12) / 10).toFixed(1));
      const businessName = `${prefixes[index % prefixes.length]} ${town} ${niche}`;
      const slug = businessName.toLowerCase().replace(/[^a-z0-9]+/g, "");

      return {
        businessName,
        niche,
        town,
        phone: `(781) 555-${String(2200 + index).slice(-4)}`,
        email: `info@${slug}.com`,
        website: hasWebsite ? `https://${slug}.com` : null,
        address: `${40 + index} Market St, ${town}, MA`,
        googleRating,
        reviewCount,
        ownerName: ["Jamie", "Pat", "Sam", "Drew", "Quinn"][index % 5],
        opportunityScore: calculateOpportunityScore({ ...audit, reviewCount, googleRating }),
        notes: "Mock discovery result. Ready for Google Places integration.",
        audit: {
          ...audit,
          opportunityNotes: generateOpportunityNotes({ ...audit, reviewCount, googleRating })
        }
      };
    });
  }
}
