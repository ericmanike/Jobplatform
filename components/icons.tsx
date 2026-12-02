import type { ReactNode } from "react";

function Svg({ children, size = 24 }: { children: ReactNode; size?: number }) {
  return (
    <svg className="icon" viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
      {children}
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.2 4.2" />
    </svg>
  );
}

export function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

export function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} aria-hidden="true">
      <path d="M6.5 4.8c0-.7.6-1.3 1.3-1.3h8.4c.7 0 1.3.6 1.3 1.3V21L12 17.4 6.5 21V4.8Z" />
    </svg>
  );
}

export function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4.2 10h11.6M10.5 4.7l5.3 5.3-5.3 5.3" />
    </svg>
  );
}

export function BackIcon() {
  return (
    <Svg size={20}>
      <path d="M15.8 10H4.2M9.5 4.7 4.2 10l5.3 5.3" />
    </Svg>
  );
}

export function BriefcaseIcon() {
  return (
    <Svg>
      <rect x="3.5" y="7" width="17" height="12.5" rx="1.8" />
      <path d="M8.5 7V5.3c0-.7.6-1.3 1.3-1.3h4.4c.7 0 1.3.6 1.3 1.3V7M3.5 12.5h17" />
    </Svg>
  );
}

export function ClockIcon() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

export function CashIcon() {
  return (
    <Svg>
      <rect x="3" y="6.5" width="18" height="11" rx="1.6" />
      <circle cx="12" cy="12" r="2.4" />
    </Svg>
  );
}

export function GridIcon() {
  return (
    <Svg>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
    </Svg>
  );
}

export function FileIcon() {
  return (
    <Svg>
      <path d="M14 3.5H7.3c-.7 0-1.3.6-1.3 1.3v14.4c0 .7.6 1.3 1.3 1.3h9.4c.7 0 1.3-.6 1.3-1.3V7.5l-4-4Z" />
      <path d="M14 3.5v4h4M9 12.5h6M9 16h6" />
    </Svg>
  );
}

export function ResumeIcon() {
  return (
    <Svg>
      <rect x="5" y="3.5" width="14" height="17" rx="1.6" />
      <circle cx="12" cy="9" r="2.2" />
      <path d="M8.5 14.5c.7-1.4 2-2.1 3.5-2.1s2.8.7 3.5 2.1M8.5 17.5h7" />
    </Svg>
  );
}

export function UserIcon() {
  return (
    <Svg>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.8 20c.9-3.5 3.8-5.5 7.2-5.5s6.3 2 7.2 5.5" />
    </Svg>
  );
}

export function UsersIcon() {
  return (
    <Svg>
      <circle cx="9" cy="8.5" r="3.3" />
      <path d="M2.8 19.5c.7-3 3.2-4.8 6.2-4.8s5.5 1.8 6.2 4.8M15.5 5.4a3.3 3.3 0 0 1 0 6.3M17.6 14.9c1.8.6 3.1 2.2 3.6 4.6" />
    </Svg>
  );
}

export function BuildingIcon() {
  return (
    <Svg>
      <path d="M4.5 20.5V5c0-.8.7-1.5 1.5-1.5h7c.8 0 1.5.7 1.5 1.5v15.5M14.5 9.5H18c.8 0 1.5.7 1.5 1.5v9.5M3 20.5h18" />
      <path d="M8 7.5h3M8 11h3M8 14.5h3" />
    </Svg>
  );
}

export function PlusIcon() {
  return (
    <Svg>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function LogoutIcon() {
  return (
    <Svg>
      <path d="M14.5 4.5H18c.8 0 1.5.7 1.5 1.5v12c0 .8-.7 1.5-1.5 1.5h-3.5M10 16.5 14.5 12 10 7.5M14.5 12H4" />
    </Svg>
  );
}

export function CheckIcon() {
  return (
    <Svg>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function CloseIcon() {
  return (
    <Svg>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function FilterIcon() {
  return (
    <Svg>
      <path d="M4 6.5h16M7 12h10M10 17.5h4" />
    </Svg>
  );
}
