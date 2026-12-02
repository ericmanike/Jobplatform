import { GH_MAIN_CITIES, GH_OTHER_TOWNS } from "@/lib/constants";

/**
 * A <select> of locations in Ghana, grouped as main cities, other towns and remote.
 * If the saved value isn't in the list (e.g. older data), it's kept as an extra option.
 */
export function LocationSelect({
  value,
  onChange,
  placeholder = "Select location",
  includeRemote = true,
  required,
  id,
  className,
  "aria-label": ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  /** Text for the empty option, e.g. "Anywhere in Ghana" on search. */
  placeholder?: string;
  includeRemote?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
}) {
  const known = [...GH_MAIN_CITIES, ...GH_OTHER_TOWNS, "Remote"];
  const custom = value && !known.some((place) => place.toLowerCase() === value.toLowerCase()) ? value : null;
  const selected = known.find((place) => place.toLowerCase() === value.toLowerCase()) ?? value;

  return (
    <select
      id={id}
      className={className}
      aria-label={ariaLabel}
      required={required}
      value={selected}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{placeholder}</option>
      {custom && <option value={custom}>{custom}</option>}
      <optgroup label="Main cities">
        {GH_MAIN_CITIES.map((place) => (
          <option key={place} value={place}>
            {place}
          </option>
        ))}
      </optgroup>
      <optgroup label="Other towns">
        {GH_OTHER_TOWNS.map((place) => (
          <option key={place} value={place}>
            {place}
          </option>
        ))}
      </optgroup>
      {includeRemote && <option value="Remote">Remote</option>}
    </select>
  );
}
