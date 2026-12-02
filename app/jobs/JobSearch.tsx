"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { JobCard } from "@/components/JobCard";
import { LocationSelect } from "@/components/LocationSelect";
import { SiteHeader, type HeaderSection } from "@/components/SiteHeader";
import { CloseIcon, FilterIcon, PinIcon, SearchIcon } from "@/components/icons";
import { EmptyState, ErrorNotice, SkeletonCards } from "@/components/ui";
import { api } from "@/lib/api";
import { CATEGORIES, EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES } from "@/lib/constants";
import type { JobFilters } from "@/lib/types";
import { useAsync } from "@/lib/use-async";

const PAGE_SIZE = 8;

const filterGroups: { key: keyof JobFilters; label: string; options: readonly string[] }[] = [
  { key: "job_type", label: "Job type", options: JOB_TYPES },
  { key: "work_mode", label: "Work setup", options: WORK_MODES },
  { key: "experience_level", label: "Experience", options: EXPERIENCE_LEVELS },
  { key: "category", label: "Field", options: CATEGORIES },
];

export function JobSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const filters: JobFilters = {
    q: params.get("q") ?? "",
    location: params.get("location") ?? "",
    job_type: params.get("job_type") ?? "",
    work_mode: params.get("work_mode") ?? "",
    experience_level: params.get("experience_level") ?? "",
    category: params.get("category") ?? "",
    page: Number(params.get("page")) || 1,
    page_size: PAGE_SIZE,
  };

  const [showFilters, setShowFilters] = useState(false);

  const results = useAsync(() => api.jobs.list(filters), [params.toString()]);

  function update(changes: Partial<Record<keyof JobFilters, string | number>>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === "" || value === undefined || value === null) next.delete(key);
      else next.set(key, String(value));
    }
    if (!("page" in changes)) next.delete("page");
    router.push(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: "page" in changes });
  }

  function clearAll() {
    router.push(pathname);
  }

  const activeFilters = filterGroups
    .map((group) => ({ group, value: filters[group.key] as string }))
    .filter((item) => item.value);

  const section: HeaderSection =
    filters.job_type === "Internship" ? "internships" : filters.job_type === "National Service" ? "service" : "jobs";

  const totalPages = results.data ? Math.max(1, Math.ceil(results.data.total / PAGE_SIZE)) : 1;
  const page = filters.page ?? 1;

  return (
    <main className="app-page">
      <SiteHeader active={section} />

      <section className="search-hero">
        <div className="page-container">
          <h1 className="page-title">Find your next opportunity</h1>
          <p className="page-subtitle">Internships, National Service and graduate roles from employers across Ghana.</p>
          <SearchForm
            key={`${filters.q}|${filters.location}`}
            initialQ={filters.q ?? ""}
            initialLocation={filters.location ?? ""}
            onSearch={(q, location) => update({ q, location })}
          />
        </div>
      </section>

      <div className="page-container search-layout">
        <aside className={`filters-panel${showFilters ? " is-open" : ""}`} aria-label="Filters">
          <div className="filters-head">
            <h2>Filters</h2>
            <button type="button" className="link-button" onClick={clearAll}>
              Clear all
            </button>
            <button
              type="button"
              className="icon-button filters-close"
              aria-label="Close filters"
              onClick={() => setShowFilters(false)}
            >
              <CloseIcon />
            </button>
          </div>
          {filterGroups.map((group) => (
            <fieldset key={group.key} className="filter-group">
              <legend>{group.label}</legend>
              {group.options.map((option) => {
                const checked = filters[group.key] === option;
                return (
                  <label key={option} className="radio-row">
                    <input
                      type="radio"
                      name={group.key}
                      checked={checked}
                      onChange={() => update({ [group.key]: option })}
                      onClick={() => checked && update({ [group.key]: "" })}
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </fieldset>
          ))}
          <button type="button" className="button button-dark filters-apply" onClick={() => setShowFilters(false)}>
            Show results
          </button>
        </aside>

        <section className="results-column" aria-live="polite" aria-busy={results.loading}>
          <div className="results-bar">
            <p>
              {results.data ? (
                <>
                  <strong>{results.data.total}</strong> {results.data.total === 1 ? "job" : "jobs"}
                  {filters.q ? <> for &ldquo;{filters.q}&rdquo;</> : null}
                  {filters.location ? <> in {filters.location}</> : null}
                </>
              ) : (
                "Searching…"
              )}
            </p>
            <button type="button" className="button filters-toggle" onClick={() => setShowFilters(true)}>
              <FilterIcon /> Filters{activeFilters.length ? ` (${activeFilters.length})` : ""}
            </button>
          </div>

          {activeFilters.length > 0 && (
            <div className="active-filters">
              {activeFilters.map(({ group, value }) => (
                <button key={group.key} type="button" className="filter-pill" onClick={() => update({ [group.key]: "" })}>
                  {value} <CloseIcon />
                  <span className="sr-only">Remove filter</span>
                </button>
              ))}
            </div>
          )}

          {results.error ? (
            <ErrorNotice message={results.error} onRetry={results.reload} />
          ) : !results.data ? (
            <div className="job-list">
              <SkeletonCards count={4} />
            </div>
          ) : results.data.items.length === 0 ? (
            <EmptyState
              title="No jobs match your search."
              body="Try fewer filters, a different keyword or another city."
              action={
                <button type="button" className="button button-dark" onClick={clearAll}>
                  Clear search
                </button>
              }
            />
          ) : (
            <>
              <div className={`job-list${results.loading ? " is-loading" : ""}`}>
                {results.data.items.map((job) => (
                  <JobCard key={job.id} job={job} layout="row" maxTags={3} />
                ))}
              </div>
              {totalPages > 1 && (
                <nav className="pagination" aria-label="Pagination">
                  <button type="button" className="button" disabled={page <= 1} onClick={() => update({ page: page - 1 })}>
                    Previous
                  </button>
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="button"
                    disabled={page >= totalPages}
                    onClick={() => update({ page: page + 1 })}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
      {showFilters && <div className="filters-backdrop" onClick={() => setShowFilters(false)} aria-hidden="true" />}
    </main>
  );
}

function SearchForm({
  initialQ,
  initialLocation,
  onSearch,
}: {
  initialQ: string;
  initialLocation: string;
  onSearch: (q: string, location: string) => void;
}) {
  const [q, setQ] = useState(initialQ);
  const [location, setLocation] = useState(initialLocation);

  return (
    <form
      className="search-bar search-bar-wide"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(q.trim(), location.trim());
      }}
    >
      <label className="search-field">
        <SearchIcon />
        <span className="sr-only">Role, skill, or company</span>
        <input
          type="search"
          placeholder="Role, skill, or company"
          value={q}
          onChange={(event) => setQ(event.target.value)}
        />
      </label>
      <span className="search-divider" />
      <label className="search-field location-field">
        <PinIcon />
        <LocationSelect
          aria-label="Location"
          placeholder="Anywhere in Ghana"
          value={location}
          onChange={setLocation}
        />
      </label>
      <button type="submit" className="button button-dark search-submit">
        Search
      </button>
    </form>
  );
}
