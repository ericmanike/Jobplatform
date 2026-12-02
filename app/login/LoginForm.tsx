"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { homeFor, useAuth } from "@/components/AuthProvider";
import { OtpStep } from "@/components/OtpStep";
import { ErrorNotice, Field } from "@/components/ui";
import { USING_MOCK_API } from "@/lib/api";
import { DEMO_ACCOUNTS } from "@/lib/mock-data";
import type { OtpChallenge } from "@/lib/types";
import { errorMessage } from "@/lib/use-async";

/** Only follow `next` to pages on this site. */
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { requestCode, verifyCode } = useAuth();
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const next = safeNext(params.get("next"));

  async function sendCode(address: string) {
    setError("");
    setSending(true);
    try {
      setChallenge(await requestCode(address.trim()));
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSending(false);
    }
  }

  if (challenge) {
    return (
      <OtpStep
        challenge={challenge}
        onVerify={async (code) => {
          const user = await verifyCode(challenge.email, code);
          router.replace(next ?? homeFor(user.role));
        }}
        onResend={() => requestCode(challenge.email)}
        onChangeEmail={() => setChallenge(null)}
      />
    );
  }

  return (
    <>
      <form
        className="form-stack"
        onSubmit={(event) => {
          event.preventDefault();
          void sendCode(email);
        }}
      >
        <Field label="Email address" hint="We'll email you a 6-digit code. No password needed.">
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        {error && <ErrorNotice message={error} />}
        <button type="submit" className="button button-dark full" disabled={sending}>
          {sending ? "Sending code…" : "Email me a sign-in code"}
        </button>
      </form>

      <p className="auth-switch">
        New to Launchpad?{" "}
        <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create a free account</Link>
      </p>

      {USING_MOCK_API && (
        <div className="demo-box">
          <p>
            <strong>Demo mode</strong>: no backend connected, so no email is sent.
          </p>
          <p className="demo-accounts">
            Sample accounts: <code>{DEMO_ACCOUNTS.seeker.email}</code> or <code>{DEMO_ACCOUNTS.employer.email}</code>.
            The code will appear on the next screen.
          </p>
        </div>
      )}
    </>
  );
}
