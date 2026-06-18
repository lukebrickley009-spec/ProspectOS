"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Score } from "@/components/ui";

type Result = {
  businessName: string;
  town: string;
  niche: string;
  phone: string;
  website: string | null;
  googleRating: number;
  reviewCount: number;
  opportunityScore: number;
  audit: { opportunityNotes: string };
};

const towns = ["Reading", "North Reading", "Wilmington", "Danvers", "Burlington", "Wakefield", "Andover"];
const niches = ["HVAC", "Plumbing", "Electrical", "Roofing", "Dentists", "Chiropractors", "Physical Therapy", "Gyms", "Salons"];

export function DiscoveryClient() {
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [provider, setProvider] = useState("");

  async function discover(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/discovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const json = await response.json();
    if (!response.ok) {
      setResults([]);
      setMessage(json.error ?? "Discovery failed.");
      setBusy(false);
      return;
    }
    setResults(json.results);
    setProvider(json.provider ?? "");
    setBusy(false);
  }

  async function importResults() {
    const form = document.querySelector<HTMLFormElement>("#discovery-form");
    if (!form) return;
    setBusy(true);
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch("/api/discovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, importResults: true })
    });
    const json = await response.json();
    setMessage(`Imported ${json.imported} prospects.`);
    setBusy(false);
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
      <section className="panel p-4">
        <h2 className="mb-3 font-semibold">Manual Add Prospect</h2>
        <form action="/api/prospects" method="post" className="space-y-3" onSubmit={async (event) => {
          event.preventDefault();
          const data = Object.fromEntries(new FormData(event.currentTarget));
          await fetch("/api/prospects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
          window.location.href = "/prospects";
        }}>
          <input name="businessName" className="field" placeholder="Business name" required />
          <input name="niche" className="field" placeholder="Niche" required />
          <input name="town" className="field" placeholder="Town" required />
          <input name="phone" className="field" placeholder="Phone" />
          <input name="email" className="field" placeholder="Email" />
          <input name="website" className="field" placeholder="Website" />
          <textarea name="notes" className="field min-h-24" placeholder="Research notes" />
          <button className="btn btn-primary w-full">Create Prospect</button>
        </form>
      </section>

      <section className="panel p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Business Discovery Tool</h2>
            <p className="text-xs text-muted">
              Source: {provider || "Mock Data"}
              {results.length ? ` · ${results.length} results` : ""}
            </p>
          </div>
          <button className="btn" onClick={importResults} disabled={!results.length || busy}>Import Results</button>
        </div>
        <form id="discovery-form" onSubmit={discover} className="grid gap-3 md:grid-cols-[1fr_1fr_120px_auto]">
          <select name="town" className="field">
            {towns.map((town) => <option key={town}>{town}</option>)}
          </select>
          <select name="niche" className="field">
            {niches.map((niche) => <option key={niche}>{niche}</option>)}
          </select>
          <select name="count" className="field" defaultValue="25">
            {[10, 25, 50].map((count) => <option key={count}>{count}</option>)}
          </select>
          <button className="btn btn-primary" disabled={busy}>{busy ? "Finding" : "Find Businesses"}</button>
        </form>
        {message ? <div className="mt-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">{message}</div> : null}
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {results.map((result) => (
            <div key={result.businessName} className="rounded-md border border-line p-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium">{result.businessName}</div>
                  <div className="text-sm text-muted">{result.town} · {result.niche} · {result.googleRating} stars · {result.reviewCount} reviews</div>
                </div>
                <Score value={result.opportunityScore} />
              </div>
              <p className="mt-3 text-sm text-muted">{result.audit.opportunityNotes}</p>
              <div className="mt-3 flex items-center gap-3 text-xs text-muted">
                <span>{result.phone}</span>
                {result.website ? <Link href={result.website} target="_blank" className="text-brand">Website</Link> : <span>No website</span>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
