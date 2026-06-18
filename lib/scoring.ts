export type AuditInput = {
  hasWebsite?: boolean;
  contactForm?: boolean;
  bookingSystem?: boolean;
  testimonials?: boolean;
  reviewSection?: boolean;
  chatWidget?: boolean;
  mobileFriendly?: boolean;
  reviewCount?: number | null;
  googleRating?: number | null;
};

export function calculateOpportunityScore(input: AuditInput) {
  let score = 3;

  if (!input.hasWebsite) score += 3;
  if (input.hasWebsite && !input.mobileFriendly) score += 2;
  if (!input.contactForm) score += 1;
  if (!input.bookingSystem) score += 1;
  if (!input.testimonials) score += 1;
  if (!input.reviewSection) score += 1;
  if (!input.chatWidget) score += 1;
  if ((input.reviewCount ?? 0) < 20) score += 1;
  if ((input.googleRating ?? 5) < 4.1) score += 1;

  return Math.max(1, Math.min(10, score));
}

export function generateOpportunityNotes(input: AuditInput) {
  const notes = [];
  if (!input.hasWebsite) notes.push("No website found");
  if (input.hasWebsite && !input.mobileFriendly) notes.push("Website may not be mobile friendly");
  if (!input.contactForm) notes.push("No contact form");
  if (!input.bookingSystem) notes.push("No online booking");
  if (!input.testimonials) notes.push("No testimonials");
  if (!input.reviewSection) notes.push("No review generation surface");
  if (!input.chatWidget) notes.push("No chat widget");
  if ((input.reviewCount ?? 0) < 20) notes.push("Low review volume");
  return notes.join("; ") || "Solid online presence with a few optimization opportunities";
}

export type OpportunityImpact = "high" | "medium" | "low";

export type AutomationOpportunity = {
  id: string;
  title: string;
  detail: string;
  impact: OpportunityImpact;
  /** Points this gap contributes to the opportunity score. */
  weight: number;
};

const impactRank: Record<OpportunityImpact, number> = { high: 0, medium: 1, low: 2 };

/**
 * Turn the website audit into concrete, sellable automation opportunities.
 * The list is sorted by impact so the strongest pitch shows first, and the
 * weights mirror calculateOpportunityScore so the score is explainable.
 */
export function generateAutomationOpportunities(input: AuditInput): AutomationOpportunity[] {
  const opportunities: AutomationOpportunity[] = [];
  const reviewCount = input.reviewCount ?? 0;
  const rating = input.googleRating ?? 5;

  if (!input.hasWebsite) {
    opportunities.push({
      id: "website",
      title: "Website / Landing Page Build",
      detail: "No website found — a conversion-focused site is the foundation for every other automation.",
      impact: "high",
      weight: 3
    });
  } else if (!input.mobileFriendly) {
    opportunities.push({
      id: "mobile",
      title: "Mobile-Optimized Redesign",
      detail: "Site is not mobile friendly — most local searches happen on phones, so this leaks leads.",
      impact: "high",
      weight: 2
    });
  }

  if (!input.bookingSystem) {
    opportunities.push({
      id: "booking",
      title: "Online Booking Automation",
      detail: "No self-serve booking — automated scheduling captures appointments around the clock.",
      impact: "high",
      weight: 1
    });
  }

  if (!input.chatWidget) {
    opportunities.push({
      id: "chat",
      title: "AI Chat & Missed-Call Text-Back",
      detail: "No chat widget — instant replies and missed-call follow-ups recover leads that would bounce.",
      impact: "high",
      weight: 1
    });
  }

  if (!input.contactForm) {
    opportunities.push({
      id: "lead-capture",
      title: "Lead Capture Form",
      detail: "No contact form — a tracked form feeds leads straight into follow-up automation.",
      impact: "medium",
      weight: 1
    });
  }

  if (!input.reviewSection || reviewCount < 20 || rating < 4.1) {
    opportunities.push({
      id: "reviews",
      title: "Review Generation Automation",
      detail:
        reviewCount < 20
          ? "Low review volume — automated review requests build trust and local ranking fast."
          : "No review surface — automated requests keep fresh reviews flowing.",
      impact: reviewCount < 20 ? "high" : "medium",
      weight: 1
    });
  }

  if (!input.testimonials) {
    opportunities.push({
      id: "testimonials",
      title: "Social Proof & Testimonials",
      detail: "No testimonials on site — surfacing wins increases conversion on existing traffic.",
      impact: "low",
      weight: 1
    });
  }

  return opportunities.sort((a, b) => impactRank[a.impact] - impactRank[b.impact] || b.weight - a.weight);
}
