"use client";

import { useImperativeHandle, useRef, type Ref } from "react";

export type OtpInputHandle = { focus(): void };

/**
 * A one-time code entered as separate single-digit boxes.
 * `value` is always `length` characters, with a space for each empty box.
 * Typing moves forward, Backspace moves back, arrows navigate, and pasting
 * (or phone autofill) a whole code fills every box.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled = false,
  autoFocus = false,
  describedBy,
  ref,
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  describedBy?: string;
  ref?: Ref<OtpInputHandle>;
}) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const slots = value.padEnd(length, " ").slice(0, length).split("");

  useImperativeHandle(ref, () => ({
    focus() {
      const firstEmpty = slots.findIndex((slot) => slot === " ");
      boxes.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus();
    },
  }));

  function focusBox(index: number) {
    const box = boxes.current[Math.max(0, Math.min(length - 1, index))];
    box?.focus();
    box?.select();
  }

  function commit(next: string[]) {
    const joined = next.join("");
    onChange(joined);
    if (/^\d+$/.test(joined) && joined.length === length) onComplete?.(joined);
  }

  function handleInput(index: number, raw: string) {
    let digits = raw.replace(/\D/g, "");
    // Typing into a box that already has a digit: keep only the new one.
    if (digits.length === 2 && slots[index] !== " ") {
      digits = digits.replace(slots[index]!, "") || slots[index]!;
    }
    const next = [...slots];
    if (digits.length === 0) {
      next[index] = " ";
      commit(next);
      return;
    }
    // One digit typed, or a whole code pasted/autofilled: fill forward from this box.
    const start = digits.length >= length ? 0 : index;
    digits
      .slice(0, length - start)
      .split("")
      .forEach((digit, offset) => {
        next[start + offset] = digit;
      });
    commit(next);
    focusBox(Math.min(start + digits.length, length - 1));
  }

  function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && slots[index] === " " && index > 0) {
      event.preventDefault();
      const next = [...slots];
      next[index - 1] = " ";
      commit(next);
      focusBox(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
    }
  }

  return (
    <div className="otp-boxes" role="group" aria-label="Verification code" aria-describedby={describedBy}>
      {slots.map((slot, index) => (
        <input
          key={index}
          ref={(element) => {
            boxes.current[index] = element;
          }}
          className={`otp-box${slot === " " ? "" : " filled"}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          // Lets iOS/Android offer the code from the email or SMS in the first box.
          autoComplete={index === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1} of ${length}`}
          disabled={disabled}
          value={slot === " " ? "" : slot}
          onFocus={(event) => event.target.select()}
          onChange={(event) => handleInput(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
        />
      ))}
    </div>
  );
}
