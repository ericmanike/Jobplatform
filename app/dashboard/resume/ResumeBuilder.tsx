"use client";

import { useDeferredValue, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { DashboardHeading } from "@/components/DashboardShell";
import { LocationSelect } from "@/components/LocationSelect";
import { ResumeDocument } from "@/components/ResumeDocument";
import { BackIcon, CheckIcon, CloseIcon, PlusIcon } from "@/components/icons";
import { ErrorNotice, Field } from "@/components/ui";
import { api } from "@/lib/api";
import { INSTITUTIONS } from "@/lib/constants";
import {
  LANGUAGE_LEVELS,
  QUALIFICATIONS,
  RESUME_SECTIONS,
  RESUME_TEMPLATES,
  rid,
  sectionStatus,
  type ResumeSectionId,
} from "@/lib/resume";
import type {
  LanguageLevel,
  Resume,
  ResumeCertification,
  ResumeTemplate,
  ResumeEducation,
  ResumeExperience,
  ResumeLanguage,
  ResumeProject,
  ResumeReference,
} from "@/lib/types";
import { errorMessage } from "@/lib/use-async";

type ListKey = "experience" | "education" | "projects" | "certifications" | "languages" | "references";
type ListItem<K extends ListKey> = Resume[K][number];

const blank = {
  experience: (): ResumeExperience => ({
    id: rid(),
    role: "",
    organization: "",
    location: "",
    start: "",
    end: "",
    current: false,
    description: "",
  }),
  education: (): ResumeEducation => ({
    id: rid(),
    institution: "",
    qualification: "",
    field: "",
    start: "",
    end: "",
    grade: "",
    details: "",
  }),
  projects: (): ResumeProject => ({ id: rid(), name: "", link: "", description: "" }),
  certifications: (): ResumeCertification => ({ id: rid(), name: "", issuer: "", year: "" }),
  languages: (): ResumeLanguage => ({ id: rid(), name: "", level: "Fluent" }),
  references: (): ResumeReference => ({ id: rid(), name: "", position: "", organization: "", contact: "" }),
};

const GH_LANGUAGES = ["English", "Twi", "Fante", "Ga", "Ewe", "Dagbani", "Hausa", "Nzema", "Dagaare", "French"];

type SaveState = "draft" | "saved" | "unsaved" | "saving" | "error";

export function ResumeBuilder({ initial, isNew }: { initial: Resume; isNew: boolean }) {
  const [resume, setResume] = useState<Resume>(initial);
  // A new resume pre-filled from the profile isn't saved until the user changes something.
  const [saveState, setSaveState] = useState<SaveState>(isNew ? "draft" : "saved");
  const [saveError, setSaveError] = useState("");
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [active, setActive] = useState<ResumeSectionId>("contact");
  const navRef = useRef<HTMLElement>(null);

  // On phones the steps are a sideways strip; keep the current step in view.
  // (Only scrolls the strip itself, never the page.)
  useEffect(() => {
    const nav = navRef.current;
    const item = nav?.querySelector<HTMLElement>(".resume-nav-item.active");
    if (!nav || !item || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: item.offsetLeft - nav.clientWidth / 2 + item.clientWidth / 2, behavior: "smooth" });
  }, [active]);
  const lastSaved = useRef(JSON.stringify(initial));

  // Autosave about a second after the last change.
  useEffect(() => {
    const json = JSON.stringify(resume);
    if (json === lastSaved.current) return;
    const timer = setTimeout(async () => {
      setSaveState("saving");
      try {
        await api.resume.save(resume);
        lastSaved.current = json;
        setSaveState("saved");
        setSaveError("");
      } catch (error) {
        setSaveState("error");
        setSaveError(errorMessage(error));
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [resume]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (saveState === "saved" || saveState === "draft") return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveState]);

  function update(changes: Partial<Resume>) {
    setSaveState("unsaved");
    setResume((current) => ({ ...current, ...changes }));
  }

  function updateItem<K extends ListKey>(key: K, id: string, changes: Partial<ListItem<K>>) {
    setSaveState("unsaved");
    setResume((current) => ({
      ...current,
      [key]: (current[key] as ListItem<K>[]).map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }));
  }

  function addItem(key: ListKey) {
    setSaveState("unsaved");
    setResume((current) => ({ ...current, [key]: [...current[key], blank[key]()] }));
  }

  function removeItem(key: ListKey, id: string) {
    setSaveState("unsaved");
    setResume((current) => ({
      ...current,
      [key]: (current[key] as { id: string }[]).filter((item) => item.id !== id),
    }));
  }

  function moveItem(key: ListKey, id: string, direction: -1 | 1) {
    setSaveState("unsaved");
    setResume((current) => {
      const list = [...(current[key] as { id: string }[])];
      const index = list.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= list.length) return current;
      [list[index], list[target]] = [list[target]!, list[index]!];
      return { ...current, [key]: list };
    });
  }

  const status = sectionStatus(resume);

  function goTo(id: ResumeSectionId) {
    setActive(id);
    setView("edit");
    // Bring the section's heading into view on small screens.
    requestAnimationFrame(() => document.getElementById("resume-section-title")?.focus({ preventScroll: false }));
  }

  const listControls = (key: ListKey, id: string, index: number, total: number, label: string) => (
    <div className="entry-controls">
      <button type="button" className="icon-text-button" disabled={index === 0} onClick={() => moveItem(key, id, -1)}>
        ↑<span className="sr-only">Move {label} up</span>
      </button>
      <button type="button" className="icon-text-button" disabled={index === total - 1} onClick={() => moveItem(key, id, 1)}>
        ↓<span className="sr-only">Move {label} down</span>
      </button>
      <button type="button" className="icon-text-button danger" onClick={() => removeItem(key, id)}>
        <CloseIcon />
        <span className="sr-only">Remove {label}</span>
      </button>
    </div>
  );

  return (
    <>
      <DashboardHeading
        title="Resume builder"
        subtitle="Build a clean CV employers can read in seconds. It saves as you type."
        actions={
          <>
            <span className={`save-state save-${saveState}`} role="status">
              {saveState === "saving"
                ? "Saving…"
                : saveState === "saved"
                  ? "✓ Saved"
                  : saveState === "error"
                    ? "Not saved"
                    : saveState === "draft"
                      ? "Pre-filled from your profile"
                      : "Unsaved changes"}
            </span>
            <button
              type="button"
              className="button button-dark"
              title="Opens your browser's print window. Choose “Save as PDF”."
              onClick={() => window.print()}
            >
              Download PDF
            </button>
          </>
        }
      />

      {saveError && <ErrorNotice message={saveError} />}

      <div className="view-toggle segmented" role="tablist" aria-label="Resume view">
        <button type="button" role="tab" aria-selected={view === "edit"} className={view === "edit" ? "selected" : undefined} onClick={() => setView("edit")}>
          Edit
        </button>
        <button type="button" role="tab" aria-selected={view === "preview"} className={view === "preview" ? "selected" : undefined} onClick={() => setView("preview")}>
          Preview
        </button>
      </div>

      <div className={`resume-builder show-${view}`}>
        <aside className="resume-sidebar" aria-label="Resume sections">
          <Link href="/dashboard" className="back-link resume-back">
            <BackIcon /> Dashboard
          </Link>

          <nav className="resume-nav" ref={navRef}>
            {RESUME_SECTIONS.map((section, index) => {
              const isActive = active === section.id && view === "edit";
              const done = status[section.id];
              return (
                <button
                  key={section.id}
                  type="button"
                  className={`resume-nav-item${isActive ? " active" : ""}${done ? " done" : ""}`}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`${section.label}${done ? ", complete" : ""}`}
                  onClick={() => goTo(section.id)}
                >
                  <span className="resume-nav-dot" aria-hidden="true">
                    {done ? <CheckIcon /> : index + 1}
                  </span>
                  <span className="resume-nav-label">{section.label}</span>
                </button>
              );
            })}
          </nav>

          <TemplateGallery resume={resume} onPick={(template) => update({ template })} />
        </aside>

        <div className="resume-editor">
          <Section id="contact" active={active} onGo={goTo}>
            <div className="form-grid">
              <Field label="Full name">
                <input value={resume.full_name} onChange={(event) => update({ full_name: event.target.value })} />
              </Field>
              <Field label="Headline" hint="e.g. Accounting graduate | National Service at GRA">
                <input value={resume.headline} maxLength={100} onChange={(event) => update({ headline: event.target.value })} />
              </Field>
              <Field label="Email">
                <input type="email" value={resume.email} onChange={(event) => update({ email: event.target.value })} />
              </Field>
              <Field label="Phone" hint="e.g. +233 24 123 4567">
                <input type="tel" value={resume.phone} onChange={(event) => update({ phone: event.target.value })} />
              </Field>
              <Field label="Location">
                <LocationSelect value={resume.location} onChange={(location) => update({ location })} />
              </Field>
              <Field label="LinkedIn (optional)">
                <input type="url" value={resume.linkedin_url} onChange={(event) => update({ linkedin_url: event.target.value })} />
              </Field>
              <Field label="Portfolio / GitHub (optional)" className="span-2">
                <input type="url" value={resume.portfolio_url} onChange={(event) => update({ portfolio_url: event.target.value })} />
              </Field>
            </div>
          </Section>

          <Section id="summary" active={active} onGo={goTo}>
            <Field
              label="Summary"
              hint={`2–4 sentences: who you are, what you're good at, what you're looking for. ${resume.summary.length}/600`}
            >
              <textarea
                rows={5}
                maxLength={600}
                value={resume.summary}
                placeholder="e.g. Final-year BSc Computer Science student at KNUST with hands-on experience building web apps in React and Python. Looking for a software internship where I can contribute from day one."
                onChange={(event) => update({ summary: event.target.value })}
              />
            </Field>
          </Section>

          <Section id="experience" active={active} onGo={goTo}>
            <p className="section-tip">
              Include internships, National Service, part-time jobs, volunteering and student leadership roles.
            </p>
            {resume.experience.map((item, index) => (
              <div key={item.id} className="entry-card">
                {listControls("experience", item.id, index, resume.experience.length, item.role || "experience")}
                <div className="form-grid">
                  <Field label="Role / title">
                    <input value={item.role} onChange={(event) => updateItem("experience", item.id, { role: event.target.value })} />
                  </Field>
                  <Field label="Organisation">
                    <input value={item.organization} onChange={(event) => updateItem("experience", item.id, { organization: event.target.value })} />
                  </Field>
                  <Field label="Start">
                    <input type="month" value={item.start} onChange={(event) => updateItem("experience", item.id, { start: event.target.value })} />
                  </Field>
                  <Field label="End">
                    <input
                      type="month"
                      value={item.end}
                      disabled={item.current}
                      onChange={(event) => updateItem("experience", item.id, { end: event.target.value })}
                    />
                  </Field>
                  <label className="check-row span-2">
                    <input
                      type="checkbox"
                      checked={item.current}
                      onChange={(event) => updateItem("experience", item.id, { current: event.target.checked, end: "" })}
                    />
                    <span>I currently work here</span>
                  </label>
                  <Field label="Location (optional)" className="span-2">
                    <LocationSelect value={item.location} onChange={(location) => updateItem("experience", item.id, { location })} />
                  </Field>
                  <Field
                    label="What you did"
                    hint="One point per line. Start with a verb and add numbers where you can, e.g. “Reconciled 120+ supplier accounts monthly”."
                    className="span-2"
                  >
                    <textarea rows={4} value={item.description} onChange={(event) => updateItem("experience", item.id, { description: event.target.value })} />
                  </Field>
                </div>
              </div>
            ))}
            <AddButton onClick={() => addItem("experience")}>Add experience</AddButton>
          </Section>

          <Section id="education" active={active} onGo={goTo}>
            {resume.education.map((item, index) => (
              <div key={item.id} className="entry-card">
                {listControls("education", item.id, index, resume.education.length, item.institution || "education")}
                <div className="form-grid">
                  <Field label="School / institution" className="span-2">
                    <input
                      list="resume-institutions"
                      value={item.institution}
                      onChange={(event) => updateItem("education", item.id, { institution: event.target.value })}
                    />
                  </Field>
                  <Field label="Qualification">
                    <select value={item.qualification} onChange={(event) => updateItem("education", item.id, { qualification: event.target.value })}>
                      <option value="">Select</option>
                      {item.qualification && !QUALIFICATIONS.includes(item.qualification) && <option>{item.qualification}</option>}
                      {QUALIFICATIONS.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Programme / field" hint="e.g. Computer Science, Accounting">
                    <input value={item.field} onChange={(event) => updateItem("education", item.id, { field: event.target.value })} />
                  </Field>
                  <Field label="Start">
                    <input type="month" value={item.start} onChange={(event) => updateItem("education", item.id, { start: event.target.value })} />
                  </Field>
                  <Field label="End (or expected)">
                    <input type="month" value={item.end} onChange={(event) => updateItem("education", item.id, { end: event.target.value })} />
                  </Field>
                  <Field label="Class / grade (optional)" hint="e.g. Second Class Upper, CWA 72" className="span-2">
                    <input value={item.grade} onChange={(event) => updateItem("education", item.id, { grade: event.target.value })} />
                  </Field>
                  <Field label="Highlights (optional)" hint="Relevant courses, final-year project, awards." className="span-2">
                    <textarea rows={3} value={item.details} onChange={(event) => updateItem("education", item.id, { details: event.target.value })} />
                  </Field>
                </div>
              </div>
            ))}
            <datalist id="resume-institutions">
              {INSTITUTIONS.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <AddButton onClick={() => addItem("education")}>Add education</AddButton>
          </Section>

          <Section id="skills" active={active} onGo={goTo}>
            <SkillsInput skills={resume.skills} onChange={(skills) => update({ skills })} />
          </Section>

          <Section id="projects" active={active} onGo={goTo}>
            <p className="section-tip">Final-year projects, side projects, competitions or campaigns you ran.</p>
            {resume.projects.map((item, index) => (
              <div key={item.id} className="entry-card">
                {listControls("projects", item.id, index, resume.projects.length, item.name || "project")}
                <div className="form-grid">
                  <Field label="Project name">
                    <input value={item.name} onChange={(event) => updateItem("projects", item.id, { name: event.target.value })} />
                  </Field>
                  <Field label="Link (optional)">
                    <input type="url" value={item.link} onChange={(event) => updateItem("projects", item.id, { link: event.target.value })} />
                  </Field>
                  <Field label="Description" className="span-2">
                    <textarea rows={3} value={item.description} onChange={(event) => updateItem("projects", item.id, { description: event.target.value })} />
                  </Field>
                </div>
              </div>
            ))}
            <AddButton onClick={() => addItem("projects")}>Add project</AddButton>
          </Section>

          <Section id="certifications" active={active} onGo={goTo}>
            {resume.certifications.map((item, index) => (
              <div key={item.id} className="entry-card">
                {listControls("certifications", item.id, index, resume.certifications.length, item.name || "certification")}
                <div className="form-grid three">
                  <Field label="Certificate">
                    <input value={item.name} onChange={(event) => updateItem("certifications", item.id, { name: event.target.value })} />
                  </Field>
                  <Field label="Issued by">
                    <input value={item.issuer} onChange={(event) => updateItem("certifications", item.id, { issuer: event.target.value })} />
                  </Field>
                  <Field label="Year">
                    <input inputMode="numeric" maxLength={4} value={item.year} onChange={(event) => updateItem("certifications", item.id, { year: event.target.value.replace(/\D/g, "") })} />
                  </Field>
                </div>
              </div>
            ))}
            <AddButton onClick={() => addItem("certifications")}>Add certification</AddButton>
          </Section>

          <Section id="languages" active={active} onGo={goTo}>
            {resume.languages.map((item, index) => (
              <div key={item.id} className="entry-card compact">
                {listControls("languages", item.id, index, resume.languages.length, item.name || "language")}
                <div className="form-grid">
                  <Field label="Language">
                    <input list="gh-languages" value={item.name} onChange={(event) => updateItem("languages", item.id, { name: event.target.value })} />
                  </Field>
                  <Field label="Level">
                    <select value={item.level} onChange={(event) => updateItem("languages", item.id, { level: event.target.value as LanguageLevel })}>
                      {LANGUAGE_LEVELS.map((level) => (
                        <option key={level}>{level}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>
            ))}
            <datalist id="gh-languages">
              {GH_LANGUAGES.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <AddButton onClick={() => addItem("languages")}>Add language</AddButton>
          </Section>

          <Section id="references" active={active} onGo={goTo}>
            <label className="check-row">
              <input
                type="checkbox"
                checked={resume.references_on_request}
                onChange={(event) => update({ references_on_request: event.target.checked })}
              />
              <span>Show &ldquo;Available on request&rdquo; instead of listing referees</span>
            </label>
            {!resume.references_on_request && (
              <>
                {resume.references.map((item, index) => (
                  <div key={item.id} className="entry-card">
                    {listControls("references", item.id, index, resume.references.length, item.name || "reference")}
                    <div className="form-grid">
                      <Field label="Name">
                        <input value={item.name} onChange={(event) => updateItem("references", item.id, { name: event.target.value })} />
                      </Field>
                      <Field label="Position">
                        <input value={item.position} onChange={(event) => updateItem("references", item.id, { position: event.target.value })} />
                      </Field>
                      <Field label="Organisation">
                        <input value={item.organization} onChange={(event) => updateItem("references", item.id, { organization: event.target.value })} />
                      </Field>
                      <Field label="Phone or email">
                        <input value={item.contact} onChange={(event) => updateItem("references", item.id, { contact: event.target.value })} />
                      </Field>
                    </div>
                  </div>
                ))}
                <AddButton onClick={() => addItem("references")}>Add referee</AddButton>
              </>
            )}
          </Section>

          <p className="muted-line resume-apply-note">
            When you apply for a job, you can attach this resume instead of a CV link. <Link href="/jobs">Browse jobs</Link>
          </p>
        </div>

        <div className="resume-preview-wrap">
          <div className="resume-preview-sheet">
            <ResumeDocument resume={resume} />
          </div>
        </div>
      </div>

      <PrintCopy resume={resume} />
    </>
  );
}

/**
 * Thumbnails of every template, drawn with the user's own resume.
 * Uses a deferred copy so typing stays fast while 15 thumbnails redraw.
 */
function TemplateGallery({ resume, onPick }: { resume: Resume; onPick: (template: ResumeTemplate) => void }) {
  const deferred = useDeferredValue(resume);
  return (
    <div className="template-gallery">
      <h2 className="field-label" id="template-gallery-title">
        Templates
      </h2>
      <div className="template-grid" role="radiogroup" aria-labelledby="template-gallery-title">
        {RESUME_TEMPLATES.map((template) => {
          const selected = resume.template === template.id;
          return (
            <button
              key={template.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`template-option${selected ? " selected" : ""}`}
              onClick={() => onPick(template.id)}
            >
              <span className="template-thumb" aria-hidden="true">
                <ResumeDocument resume={{ ...deferred, template: template.id }} />
              </span>
              <span className="template-name">
                {selected && <CheckIcon />}
                {template.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const subscribeNothing = () => () => {};

/**
 * A copy of the resume placed directly in <body>, shown only when printing,
 * so "Download PDF" (the browser's Save as PDF) contains just the resume.
 */
function PrintCopy({ resume }: { resume: Resume }) {
  const isClient = useSyncExternalStore(subscribeNothing, () => true, () => false);
  if (!isClient) return null;
  return createPortal(
    <div className="print-root">
      <ResumeDocument resume={resume} />
    </div>,
    document.body,
  );
}

/** One section of the form. Only the active one renders, with Previous / Next underneath. */
function Section({
  id,
  active,
  onGo,
  children,
}: {
  id: ResumeSectionId;
  active: ResumeSectionId;
  onGo: (id: ResumeSectionId) => void;
  children: ReactNode;
}) {
  if (id !== active) return null;
  const index = RESUME_SECTIONS.findIndex((section) => section.id === id);
  const section = RESUME_SECTIONS[index]!;
  const previous = RESUME_SECTIONS[index - 1];
  const next = RESUME_SECTIONS[index + 1];

  return (
    <section className="panel resume-section" aria-labelledby="resume-section-title">
      <p className="resume-step">
        Step {index + 1} of {RESUME_SECTIONS.length}
        {section.optional && " · Optional"}
      </p>
      <h2 id="resume-section-title" tabIndex={-1}>
        {section.label}
      </h2>
      <div className="resume-section-body">{children}</div>
      <div className="resume-step-nav">
        {previous ? (
          <button type="button" className="button button-outline" onClick={() => onGo(previous.id)}>
            ← {previous.label}
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button type="button" className="button button-dark" onClick={() => onGo(next.id)}>
            Next: {next.label} →
          </button>
        ) : (
          <button type="button" className="button button-dark" onClick={() => window.print()}>
            Finish &amp; download PDF
          </button>
        )}
      </div>
    </section>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="button button-outline add-entry" onClick={onClick}>
      <PlusIcon /> {children}
    </button>
  );
}

function SkillsInput({ skills, onChange }: { skills: string[]; onChange: (skills: string[]) => void }) {
  const [draft, setDraft] = useState("");

  function add(raw: string) {
    const additions = raw
      .split(",")
      .map((skill) => skill.trim())
      .filter((skill) => skill && !skills.some((existing) => existing.toLowerCase() === skill.toLowerCase()));
    if (additions.length) onChange([...skills, ...additions]);
    setDraft("");
  }

  return (
    <div className="skills-input">
      {skills.length > 0 && (
        <ul className="skill-chips">
          {skills.map((skill) => (
            <li key={skill}>
              {skill}
              <button type="button" aria-label={`Remove ${skill}`} onClick={() => onChange(skills.filter((item) => item !== skill))}>
                <CloseIcon />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Field label="Add a skill" hint="Press Enter or comma to add. Mix technical skills (Excel, Python, QuickBooks) with soft skills (Teamwork, Public speaking).">
        <input
          value={draft}
          onChange={(event) => {
            const value = event.target.value;
            if (value.includes(",")) add(value);
            else setDraft(value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add(draft);
            } else if (event.key === "Backspace" && !draft && skills.length) {
              onChange(skills.slice(0, -1));
            }
          }}
          onBlur={() => draft.trim() && add(draft)}
        />
      </Field>
    </div>
  );
}
