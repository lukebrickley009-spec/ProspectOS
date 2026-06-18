"use client";

import { useState } from "react";

export function SettingsClient({ prospectCount }: { prospectCount: number }) {
  const [theme, setTheme] = useState("dark");
  const [busy, setBusy] = useState(false);

  function applyTheme(value: string) {
    setTheme(value);
    document.documentElement.classList.toggle("light", value === "light");
    document.body.classList.toggle("light", value === "light");
  }

  async function resetSeed() {
    setBusy(true);
    await fetch("/api/settings/seed", { method: "POST" });
    window.location.reload();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className="panel p-4">
        <h2 className="mb-3 font-semibold">Theme Settings</h2>
        <div className="flex rounded-md border border-line p-1">
          {["dark", "light"].map((value) => (
            <button
              key={value}
              className={`flex-1 rounded px-3 py-2 text-sm capitalize ${theme === value ? "bg-brand text-zinc-950" : "text-muted"}`}
              onClick={() => applyTheme(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </section>

      <section className="panel p-4">
        <h2 className="mb-3 font-semibold">Database Management</h2>
        <div className="text-sm text-muted">Current prospects</div>
        <div className="mt-1 text-3xl font-semibold">{prospectCount}</div>
      </section>

      <section className="panel p-4">
        <h2 className="mb-3 font-semibold">Seed Data Reset</h2>
        <p className="mb-4 text-sm text-muted">Reset to the curated 30-prospect local business dataset.</p>
        <button className="btn btn-primary w-full" onClick={resetSeed} disabled={busy}>{busy ? "Resetting" : "Reset Seed Data"}</button>
      </section>
    </div>
  );
}
