"use client";

import { useEffect, useRef, useState } from "react";
import type { OtpChallenge } from "@/lib/types";
import { errorMessage } from "@/lib/use-async";
import { OtpInput, type OtpInputHandle } from "./OtpInput";
import { ErrorNotice } from "./ui";

const CODE_LENGTH = 6;
const isComplete = (value: string) => value.length === CODE_LENGTH && /^\d+$/.test(value);

/**
 * Second step of sign-in and sign-up: the user types the 6-digit code we emailed.
 * The code is submitted automatically once all six digits are in.
 */
export function OtpStep({
  challenge,
  onVerify,
  onResend,
  onChangeEmail,
}: {
  challenge: OtpChallenge;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<OtpChallenge>;
  onChangeEmail: () => void;
}) {
  const [current, setCurrent] = useState(challenge);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resendAt, setResendAt] = useState(() => Date.now() + challenge.resend_in * 1000);
  const [now, setNow] = useState(() => Date.now());
  const inputRef = useRef<OtpInputHandle>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));

  async function verify(value: string) {
    if (!isComplete(value) || verifying) return;
    setError("");
    setVerifying(true);
    try {
      await onVerify(value);
    } catch (caught) {
      setError(errorMessage(caught));
      setCode("");
      setVerifying(false);
      // Wait for the boxes to be re-enabled before focusing.
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }

  async function resend() {
    setError("");
    setNotice("");
    try {
      const next = await onResend();
      setCurrent(next);
      setResendAt(Date.now() + next.resend_in * 1000);
      setCode("");
      setNotice("We've sent a new code.");
      inputRef.current?.focus();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  return (
    <div className="otp-step">
      <p className="otp-sent">
        We sent a {CODE_LENGTH}-digit code to <strong>{current.email}</strong>. It expires in{" "}
        {Math.round(current.expires_in / 60)} minutes.
      </p>

      {current.dev_code && (
        <p className="otp-demo">
          <strong>Demo mode:</strong> no email is sent. Your code is{" "}
          <button
            type="button"
            className="link-button"
            aria-label={`Use code ${current.dev_code}`}
            onClick={() => {
              setCode(current.dev_code!);
              void verify(current.dev_code!);
            }}
          >
            {current.dev_code}
          </button>
        </p>
      )}

      <form
        className="form-stack"
        onSubmit={(event) => {
          event.preventDefault();
          void verify(code);
        }}
      >
        <div className="field">
          <span className="field-label" id="otp-label">
            Verification code
          </span>
          <OtpInput
            ref={inputRef}
            value={code}
            length={CODE_LENGTH}
            autoFocus
            disabled={verifying}
            describedBy="otp-help"
            onChange={setCode}
            onComplete={(value) => void verify(value)}
          />
          <span id="otp-help" className="field-hint">
            Can&apos;t find it? Check your spam or promotions folder.
          </span>
        </div>
        {error && <ErrorNotice message={error} />}
        {notice && !error && <p className="saved-note" role="status">{notice}</p>}
        <button type="submit" className="button button-dark full" disabled={verifying || !isComplete(code)}>
          {verifying ? "Verifying…" : "Verify and continue"}
        </button>
      </form>

      <div className="otp-links">
        <button type="button" className="link-button" disabled={wait > 0} onClick={resend}>
          {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
        </button>
        <button type="button" className="link-button" onClick={onChangeEmail}>
          Use a different email
        </button>
      </div>
    </div>
  );
}
