"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardHeading } from "@/components/DashboardShell";
import { CompanyLogo, ErrorNotice, Field, PageLoader } from "@/components/ui";
import { api } from "@/lib/api";
import { LocationSelect } from "@/components/LocationSelect";
import { COMPANY_SIZES } from "@/lib/constants";
import type { Company } from "@/lib/types";
import { errorMessage, useAsync } from "@/lib/use-async";

// Logo colours that sit well with the site palette.
const COLORS = ["#1d3557", "#457b9d", "#2a7a4b", "#e76f51", "#9c4a12", "#5b3a29", "#0f766e"];

export default function CompanyPage() {
  const welcome = useSearchParams().get("welcome") === "1";
  const company = useAsync(() => api.employer.company(), []);

  return (
    <>
      <DashboardHeading
        title={welcome ? "Welcome! Tell candidates about your company" : "Company profile"}
        subtitle="This appears on every job you post."
      />
      {company.error ? (
        <ErrorNotice message={company.error} onRetry={company.reload} />
      ) : !company.data ? (
        <PageLoader />
      ) : (
        <CompanyForm initial={company.data} />
      )}
    </>
  );
}

function CompanyForm({ initial }: { initial: Company }) {
  const [company, setCompany] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  const set = <K extends keyof Company>(key: K, value: Company[K]) => {
    setStatus("idle");
    setCompany((current) => ({ ...current, [key]: value }));
  };

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("saving");
    try {
      const { id: _id, ...rest } = company;
      void _id;
      setCompany(await api.employer.updateCompany(rest));
      setStatus("saved");
    } catch (caught) {
      setError(errorMessage(caught));
      setStatus("idle");
    }
  }

  return (
    <form className="panel form-grid" onSubmit={submit}>
      <div className="logo-editor span-2">
        <CompanyLogo company={company} size={64} />
        <div>
          <Field label="Logo letters" hint="1–2 characters until logo upload is available.">
            <input
              maxLength={2}
              value={company.logo_initials}
              onChange={(event) => set("logo_initials", event.target.value.toUpperCase())}
            />
          </Field>
          <div className="color-row" role="radiogroup" aria-label="Logo colour">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                role="radio"
                aria-checked={company.logo_color === color}
                aria-label={`Colour ${color}`}
                className={`color-swatch${company.logo_color === color ? " selected" : ""}`}
                style={{ background: color }}
                onClick={() => set("logo_color", color)}
              />
            ))}
          </div>
        </div>
      </div>

      <Field label="Company name">
        <input required value={company.name} onChange={(event) => set("name", event.target.value)} />
      </Field>
      <Field label="Industry" hint="e.g. Fintech, Agribusiness, Healthcare">
        <input value={company.industry} onChange={(event) => set("industry", event.target.value)} />
      </Field>
      <Field label="Company size">
        <select value={company.size} onChange={(event) => set("size", event.target.value)}>
          <option value="">Select size</option>
          {COMPANY_SIZES.map((size) => (
            <option key={size} value={size}>
              {size} employees
            </option>
          ))}
        </select>
      </Field>
      <Field label="Head office">
        <LocationSelect
          value={company.location}
          includeRemote={false}
          onChange={(value) => set("location", value)}
        />
      </Field>
      <Field label="Website" className="span-2">
        <input type="url" placeholder="https://" value={company.website} onChange={(event) => set("website", event.target.value)} />
      </Field>
      <Field label="About the company" hint="What you do, who you serve, and what it's like to work with you." className="span-2">
        <textarea rows={6} maxLength={3000} value={company.description} onChange={(event) => set("description", event.target.value)} />
      </Field>

      <div className="form-footer span-2">
        {error && <ErrorNotice message={error} />}
        {status === "saved" && <span className="saved-note">✓ Company profile saved</span>}
        <button type="submit" className="button button-dark" disabled={status === "saving"}>
          {status === "saving" ? "Saving…" : "Save company profile"}
        </button>
      </div>
    </form>
  );
}
