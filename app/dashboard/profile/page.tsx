"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { DashboardHeading } from "@/components/DashboardShell";
import { ErrorNotice, Field } from "@/components/ui";
import { api } from "@/lib/api";
import { LocationSelect } from "@/components/LocationSelect";
import { INSTITUTIONS } from "@/lib/constants";
import { blankProfile } from "@/lib/mock-data";
import type { SeekerProfile } from "@/lib/types";
import { errorMessage } from "@/lib/use-async";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const welcome = useSearchParams().get("welcome") === "1";

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profile, setProfile] = useState<SeekerProfile>(user?.profile ?? blankProfile());
  const [skillsText, setSkillsText] = useState((user?.profile?.skills ?? []).join(", "));
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  const set = <K extends keyof SeekerProfile>(key: K, value: SeekerProfile[K]) => {
    setStatus("idle");
    setProfile((current) => ({ ...current, [key]: value }));
  };

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("saving");
    try {
      const skills = skillsText
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);
      const updated = await api.auth.updateMe({
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        profile: { ...profile, skills },
      });
      setUser(updated);
      setStatus("saved");
    } catch (caught) {
      setError(errorMessage(caught));
      setStatus("idle");
    }
  }

  const year = new Date().getFullYear();

  return (
    <>
      <DashboardHeading
        title={welcome ? "Welcome! Let's set up your profile" : "My profile"}
        subtitle="Employers see this when you apply. A complete profile gets more responses."
      />

      <form className="panel form-grid" onSubmit={submit}>
        <h2 className="form-section-title">Personal details</h2>
        <Field label="Full name">
          <input required value={fullName} onChange={(event) => setFullName(event.target.value)} />
        </Field>
        <Field label="Phone number" hint="e.g. +233 24 123 4567">
          <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </Field>
        <Field label="Headline" hint="e.g. Final-year Computer Science student at KNUST" className="span-2">
          <input value={profile.headline} maxLength={120} onChange={(event) => set("headline", event.target.value)} />
        </Field>
        <Field label="Location">
          <LocationSelect value={profile.location} onChange={(value) => set("location", value)} />
        </Field>
        <Field label="Email">
          <input value={user?.email ?? ""} disabled />
        </Field>

        <h2 className="form-section-title">Education</h2>
        <Field label="School / institution">
          <input list="institutions" value={profile.institution} onChange={(event) => set("institution", event.target.value)} />
          <datalist id="institutions">
            {INSTITUTIONS.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </Field>
        <Field label="Programme" hint="e.g. BSc Computer Science, HND Accounting">
          <input value={profile.programme} onChange={(event) => set("programme", event.target.value)} />
        </Field>
        <Field label="Graduation year">
          <select
            value={profile.graduation_year ?? ""}
            onChange={(event) => set("graduation_year", event.target.value ? Number(event.target.value) : null)}
          >
            <option value="">Select year</option>
            {Array.from({ length: 12 }, (_, index) => year + 5 - index).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>

        <h2 className="form-section-title">Skills & links</h2>
        <Field label="Skills" hint="Separate with commas, e.g. Excel, React, Customer service" className="span-2">
          <input value={skillsText} onChange={(event) => { setStatus("idle"); setSkillsText(event.target.value); }} />
        </Field>
        <Field label="CV link" hint="A public Google Drive or Dropbox link to your CV (PDF)." className="span-2">
          <input type="url" value={profile.resume_url} onChange={(event) => set("resume_url", event.target.value)} />
        </Field>
        <Field label="LinkedIn (optional)">
          <input type="url" value={profile.linkedin_url} onChange={(event) => set("linkedin_url", event.target.value)} />
        </Field>
        <Field label="Portfolio / GitHub (optional)">
          <input type="url" value={profile.portfolio_url} onChange={(event) => set("portfolio_url", event.target.value)} />
        </Field>
        <Field label="About you" hint="2–4 sentences about what you're good at and what you're looking for." className="span-2">
          <textarea rows={5} maxLength={1500} value={profile.bio} onChange={(event) => set("bio", event.target.value)} />
        </Field>

        <div className="form-footer span-2">
          {error && <ErrorNotice message={error} />}
          {status === "saved" && <span className="saved-note">✓ Profile saved</span>}
          <button type="submit" className="button button-dark" disabled={status === "saving"}>
            {status === "saving" ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>
    </>
  );
}
