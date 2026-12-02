import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { PageLoader } from "@/components/ui";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to apply, track applications or manage your job posts.">
      <Suspense fallback={<PageLoader />}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
