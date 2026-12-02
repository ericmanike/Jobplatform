import type { ReactNode } from "react";
import Image from "next/image";
import authPhoto from "@/public/images/work4.jpg";
import { Brand } from "./ui";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="auth-page">
      <aside className="auth-aside">
        {/* Photo behind the panel's text, with a navy gradient overlay for contrast. */}
        <div className="auth-aside-photo" aria-hidden="true">
          <Image src={authPhoto} alt="" fill placeholder="blur" sizes="(min-width: 901px) 45vw, 1px" />
        </div>
        <Brand />
        <div>
          <p className="section-kicker">BUILT FOR GHANA&apos;S NEXT GENERATION</p>
          <h2>Internships, National Service and first jobs in one place.</h2>
          <ul>
            <li>One profile for every application</li>
            <li>Track every application from submitted to offer</li>
            <li>Employers from Accra to Tamale</li>
          </ul>
        </div>
      </aside>
      <section className="auth-main">
        <div className="auth-mobile-brand">
          <Brand />
        </div>
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
