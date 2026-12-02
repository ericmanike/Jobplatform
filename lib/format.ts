import type { Job } from "./types";

const money = new Intl.NumberFormat("en-GH", { maximumFractionDigits: 0 });

export function currencySymbol(code: string) {
  return code === "GHS" ? "GH₵" : code;
}

export function formatSalary(job: Pick<Job, "salary_min" | "salary_max" | "salary_period" | "currency">) {
  const { salary_min: min, salary_max: max, salary_period: period } = job;
  if (min == null && max == null) return "Salary not disclosed";
  const symbol = currencySymbol(job.currency || "GHS");
  const range =
    min != null && max != null && min !== max
      ? `${money.format(min)}–${money.format(max)}`
      : money.format((min ?? max) as number);
  return `${symbol} ${range} / ${period === "hour" ? "hr" : period === "year" ? "yr" : "mo"}`;
}

export function timeAgo(iso: string) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const units: [number, string][] = [
    [60 * 60 * 24 * 365, "year"],
    [60 * 60 * 24 * 30, "month"],
    [60 * 60 * 24 * 7, "week"],
    [60 * 60 * 24, "day"],
    [60 * 60, "hour"],
    [60, "minute"],
  ];
  for (const [size, name] of units) {
    const value = Math.floor(seconds / size);
    if (value >= 1) return `${value} ${name}${value > 1 ? "s" : ""} ago`;
  }
  return "Just now";
}

export function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function daysLeft(deadline: string | null) {
  if (!deadline) return null;
  const end = new Date(deadline);
  end.setHours(23, 59, 59, 999);
  return Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}
