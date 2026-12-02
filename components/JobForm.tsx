"use client";

import { useState } from "react";
import { CATEGORIES, EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES } from "@/lib/constants";
import type { Job, JobInput, JobStatus } from "@/lib/types";
import { errorMessage } from "@/lib/use-async";
import { LocationSelect } from "./LocationSelect";
import { ErrorNotice, Field } from "./ui";

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

const emptyJob: JobInput = {
  title: "",
  description: "",
  responsibilities: [],
  requirements: [],
  skills: [],
  location: "Accra",
  work_mode: "On-site",
  job_type: "Internship",
  category: CATEGORIES[0]!,
  experience_level: "Student",
  salary_min: null,
  salary_max: null,
  salary_period: "month",
  currency: "GHS",
  deadline: null,
  status: "open",
};

export function JobForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Job;
  submitLabel: string;
  onSubmit: (input: JobInput) => Promise<void>;
}) {
  const start: JobInput = initial ? { ...emptyJob, ...initial } : emptyJob;
  const [job, setJob] = useState<JobInput>(start);
  const [responsibilities, setResponsibilities] = useState(start.responsibilities.join("\n"));
  const [requirements, setRequirements] = useState(start.requirements.join("\n"));
  const [skills, setSkills] = useState(start.skills.join(", "));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof JobInput>(key: K, value: JobInput[K]) => setJob((current) => ({ ...current, [key]: value }));
  const money = (value: string) => (value === "" ? null : Math.max(0, Number(value)));

  async function save(status?: JobStatus) {
    if (job.salary_min != null && job.salary_max != null && job.salary_min > job.salary_max) {
      return setError("Minimum pay can't be more than maximum pay.");
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        ...job,
        title: job.title.trim(),
        description: job.description.trim(),
        responsibilities: lines(responsibilities),
        requirements: lines(requirements),
        skills: skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        status: status ?? job.status,
      });
    } catch (caught) {
      setError(errorMessage(caught));
      setSubmitting(false);
    }
  }

  return (
    <form
      className="panel form-grid"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <h2 className="form-section-title">The basics</h2>
      <Field label="Job title" hint="e.g. Marketing Intern, Graduate Trainee – Finance" className="span-2">
        <input required maxLength={120} value={job.title} onChange={(event) => set("title", event.target.value)} />
      </Field>
      <Field label="Job type">
        <select value={job.job_type} onChange={(event) => set("job_type", event.target.value as JobInput["job_type"])}>
          {JOB_TYPES.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </Field>
      <Field label="Field">
        <select value={job.category} onChange={(event) => set("category", event.target.value)}>
          {CATEGORIES.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </Field>
      <Field label="Experience level">
        <select
          value={job.experience_level}
          onChange={(event) => set("experience_level", event.target.value as JobInput["experience_level"])}
        >
          {EXPERIENCE_LEVELS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </Field>
      <Field label="Work setup">
        <select value={job.work_mode} onChange={(event) => set("work_mode", event.target.value as JobInput["work_mode"])}>
          {WORK_MODES.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </Field>
      <Field label="Location">
        <LocationSelect required value={job.location} onChange={(value) => set("location", value)} />
      </Field>
      <Field label="Application deadline" hint="Leave empty to keep it open until filled.">
        <input
          type="date"
          value={job.deadline ?? ""}
          onChange={(event) => set("deadline", event.target.value || null)}
        />
      </Field>

      <h2 className="form-section-title">Pay</h2>
      <Field label="Minimum (GH₵)">
        <input
          type="number"
          min={0}
          inputMode="numeric"
          value={job.salary_min ?? ""}
          onChange={(event) => set("salary_min", money(event.target.value))}
        />
      </Field>
      <Field label="Maximum (GH₵)">
        <input
          type="number"
          min={0}
          inputMode="numeric"
          value={job.salary_max ?? ""}
          onChange={(event) => set("salary_max", money(event.target.value))}
        />
      </Field>
      <Field label="Paid per" hint="Leave both amounts empty to hide pay.">
        <select
          value={job.salary_period}
          onChange={(event) => set("salary_period", event.target.value as JobInput["salary_period"])}
        >
          <option value="month">Month</option>
          <option value="hour">Hour</option>
          <option value="year">Year</option>
        </select>
      </Field>

      <h2 className="form-section-title">Description</h2>
      <Field label="About the role" className="span-2">
        <textarea
          required
          rows={5}
          maxLength={5000}
          value={job.description}
          onChange={(event) => set("description", event.target.value)}
        />
      </Field>
      <Field label="Responsibilities" hint="One per line." className="span-2">
        <textarea rows={5} value={responsibilities} onChange={(event) => setResponsibilities(event.target.value)} />
      </Field>
      <Field label="Requirements" hint="One per line." className="span-2">
        <textarea rows={5} value={requirements} onChange={(event) => setRequirements(event.target.value)} />
      </Field>
      <Field label="Skills" hint="Separate with commas, e.g. Excel, Python, Communication" className="span-2">
        <input value={skills} onChange={(event) => setSkills(event.target.value)} />
      </Field>

      <div className="form-footer span-2">
        {error && <ErrorNotice message={error} />}
        {!initial && (
          <button
            type="button"
            className="button button-outline"
            disabled={submitting}
            onClick={(event) => {
              const form = event.currentTarget.form;
              if (form?.reportValidity()) void save("draft");
            }}
          >
            Save as draft
          </button>
        )}
        <button type="submit" className="button button-dark" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
