import { GooglePlacesProvider } from "./google-places";
import { MockDiscoveryProvider } from "./mock";
import { DiscoveredBusiness, DiscoveryProvider, DiscoveryRequest } from "./types";

export type { DiscoveredBusiness, DiscoveredAudit, DiscoveryProvider, DiscoveryRequest } from "./types";

const providers: Record<string, () => DiscoveryProvider> = {
  mock: () => new MockDiscoveryProvider(),
  google_places: () => new GooglePlacesProvider()
};

/**
 * Resolve the active discovery provider. Selection is driven by the
 * DISCOVERY_PROVIDER env var (defaults to "mock"); if the requested provider
 * is missing or not configured, we fall back to the mock provider so the app
 * always has a working Discovery page.
 */
export function getDiscoveryProvider(name = process.env.DISCOVERY_PROVIDER): DiscoveryProvider {
  const factory = name ? providers[name] : undefined;
  const provider = factory?.();
  if (provider?.isConfigured()) return provider;
  return new MockDiscoveryProvider();
}

/** Convenience wrapper preserved for existing callers. */
export async function discoverBusinesses(request: DiscoveryRequest): Promise<DiscoveredBusiness[]> {
  return getDiscoveryProvider().discover(request);
}
