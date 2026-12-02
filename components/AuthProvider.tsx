"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, tokenStore } from "@/lib/api";
import type { AuthResponse, OtpChallenge, RegisterInput, Role, User } from "@/lib/types";

type AuthContextValue = {
  user: User | null;
  /** False until we've checked for an existing session on page load. */
  ready: boolean;
  /** Emails a sign-in code to an existing account. */
  requestCode(email: string): Promise<OtpChallenge>;
  /** Starts sign-up and emails a code to confirm the address. */
  register(input: RegisterInput): Promise<OtpChallenge>;
  /** Confirms the emailed code and signs the user in. */
  verifyCode(email: string, code: string): Promise<User>;
  logout(): void;
  setUser(user: User): void;
  /** IDs of jobs the signed-in job seeker has saved. */
  savedIds: Set<string>;
  /** Saves or unsaves a job. Sends signed-out visitors to sign in. */
  toggleSaved(jobId: string): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function homeFor(role: Role) {
  return role === "employer" ? "/employer" : "/dashboard";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const loadSaved = useCallback(async (signedIn: User) => {
    if (signedIn.role !== "job_seeker") return setSavedIds(new Set());
    try {
      const jobs = await api.saved.list();
      setSavedIds(new Set(jobs.map((job) => job.id)));
    } catch {
      setSavedIds(new Set());
    }
  }, []);

  useEffect(() => {
    const token = tokenStore.get();
    (token ? api.auth.me() : Promise.reject(new Error("signed out")))
      .then(async (me) => {
        setUser(me);
        await loadSaved(me);
      })
      .catch(() => {
        if (token) tokenStore.clear();
      })
      .finally(() => setReady(true));
  }, [loadSaved]);

  const finishSignIn = useCallback(
    async (response: AuthResponse) => {
      tokenStore.set(response.access_token);
      setUser(response.user);
      await loadSaved(response.user);
      return response.user;
    },
    [loadSaved],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      savedIds,
      setUser,
      requestCode: (email) => api.auth.requestCode(email),
      register: (input) => api.auth.register(input),
      verifyCode: async (email, code) => finishSignIn(await api.auth.verifyCode(email, code)),
      logout() {
        tokenStore.clear();
        setUser(null);
        setSavedIds(new Set());
        router.push("/");
      },
      async toggleSaved(jobId) {
        if (!user) {
          router.push(`/login?next=${encodeURIComponent(`/jobs/${jobId}`)}`);
          return;
        }
        if (user.role !== "job_seeker") return;
        const wasSaved = savedIds.has(jobId);
        const next = new Set(savedIds);
        if (wasSaved) next.delete(jobId);
        else next.add(jobId);
        setSavedIds(next);
        try {
          if (wasSaved) await api.saved.remove(jobId);
          else await api.saved.add(jobId);
        } catch {
          setSavedIds(savedIds);
        }
      },
    }),
    [user, ready, savedIds, finishSignIn, router],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
