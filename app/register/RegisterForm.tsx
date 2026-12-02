"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { OtpStep } from "@/components/OtpStep";
import { BuildingIcon, UserIcon } from "@/components/icons";
import { ErrorNotice, Field } from "@/components/ui";
import type { OtpChallenge, Role } from "@/lib/types";
import { errorMessage } from "@/lib/use-async";
import { safeNext } from "../login/LoginForm";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { register, requestCode, verifyCode } = useAuth();
  const next = safeNext(params.get("next"));

  // Employer links (/register?role=employer) open with "I'm hiring" already selected.
  const [role, setRole] = useState<Role>(params.get("role") === "employer" ? "employer" : "job_seeker");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      setChallenge(
        await register({
          role,
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          company_name: role === "employer" ? companyName.trim() : undefined,
        }),
      );
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  if (challenge) {
    return (
      <>
        <h2 className="otp-title">Confirm your email</h2>
        <OtpStep
          challenge={challenge}
          onVerify={async (code) => {
            const user = await verifyCode(challenge.email, code);
            router.replace(next ?? (user.role === "employer" ? "/employer/company?welcome=1" : "/dashboard/profile?welcome=1"));
          }}
          onResend={() => requestCode(challenge.email)}
          onChangeEmail={() => setChallenge(null)}
        />
      </>
    );
  }

  return (
    <>
      <div className="role-picker" role="radiogroup" aria-label="Account type">
        {(
          [
            { value: "job_seeker", title: "I'm looking for work", body: "Students, graduates & job seekers", icon: <UserIcon /> },
            { value: "employer", title: "I'm hiring", body: "Post jobs & manage applicants", icon: <BuildingIcon /> },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={role === option.value}
            className={`role-option${role === option.value ? " selected" : ""}`}
            onClick={() => setRole(option.value)}
          >
            {option.icon}
            <strong>{option.title}</strong>
            <span>{option.body}</span>
          </button>
        ))}
      </div>

      <form className="form-stack" onSubmit={submit}>
        <Field label="Full name">
          <input autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} />
        </Field>
        {role === "employer" && (
          <Field label="Company name">
            <input
              autoComplete="organization"
              required
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
            />
          </Field>
        )}
        <Field
          label={role === "employer" ? "Work email" : "Email address"}
          hint="We'll send a 6-digit code to confirm it's yours."
        >
          <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </Field>
        <Field label="Phone number (optional)" hint="e.g. +233 24 123 4567">
          <input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </Field>
        <label className="check-row">
          <input type="checkbox" required checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
          <span>I agree to the Terms of Use and Privacy Policy.</span>
        </label>
        {error && <ErrorNotice message={error} />}
        <button type="submit" className="button button-dark full" disabled={submitting}>
          {submitting ? "Sending code…" : "Continue"}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Sign in</Link>
      </p>
    </>
  );
}
