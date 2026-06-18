import { DiscoveredBusiness, DiscoveryProvider, DiscoveryRequest } from "./types";

/**
 * Google Places provider scaffold.
 *
 * This is intentionally a stub: the shape, configuration check, and error
 * surface are in place so that wiring up the real API is a self-contained
 * change here. To finish the integration:
 *   1. Set GOOGLE_PLACES_API_KEY in the environment.
 *   2. Implement `discover()` using Places Text Search + Place Details
 *      (and an optional website fetch to populate the audit booleans), then
 *      run each result through `calculateOpportunityScore` /
 *      `generateOpportunityNotes` from "../scoring" exactly like MockDiscoveryProvider.
 * Nothing outside this file needs to change.
 */
export class GooglePlacesProvider implements DiscoveryProvider {
  readonly id = "google_places";
  readonly label = "Google Places";

  private readonly apiKey: string | undefined;

  constructor(apiKey = process.env.GOOGLE_PLACES_API_KEY) {
    this.apiKey = apiKey;
  }

  isConfigured() {
    return Boolean(this.apiKey);
  }

  async discover(_request: DiscoveryRequest): Promise<DiscoveredBusiness[]> {
    if (!this.isConfigured()) {
      throw new Error("Google Places provider is not configured. Set GOOGLE_PLACES_API_KEY.");
    }
    throw new Error("Google Places discovery is not implemented yet.");
  }
}
