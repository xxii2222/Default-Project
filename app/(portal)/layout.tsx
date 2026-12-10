import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { FlaskConical, Mail, Phone } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { MobileMenu, SidebarNav } from "@/components/portal-nav";
import { Avatar, BrandMark } from "@/components/ui";
import { requireViewer } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: {
    default: "Portal",
    template: "%s · Northgate Student Support",
  },
};

export default async function PortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const viewer = await requireViewer();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[276px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-brand-950 text-white lg:flex">
        <div className="px-6 pb-8 pt-7">
          <Link
            href={viewer.role === "admin" ? "/admin" : "/dashboard"}
            className="flex items-center gap-3"
          >
            <BrandMark />
            <span className="leading-tight">
              <span className="block font-serif text-lg tracking-tight">
                Northgate
              </span>
              <span className="block text-[9.5px] font-medium uppercase tracking-[0.2em] text-white/40">
                Student support
              </span>
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">
          <SidebarNav role={viewer.role} />

          <div className="mx-4 mt-7 rounded-xl border border-white/10 bg-white/[0.035] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/35">
              Support desk
            </p>
            <div className="mt-3 space-y-2.5 text-[12px] text-white/55">
              <a
                href="mailto:support@northgate.edu"
                className="flex items-center gap-2 transition hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 text-white/35" aria-hidden="true" />
                support@northgate.edu
              </a>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-white/35" aria-hidden="true" />
                +1 (555) 0142
              </p>
              <p className="pl-[22px] text-[11px] leading-relaxed text-white/35">
                Mon–Fri, 8am–6pm
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <Avatar
              name={viewer.fullName}
              size="sm"
              tone="dark"
              className="bg-white/10 ring-white/15"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">
                {viewer.fullName}
              </p>
              <p className="truncate text-[11px] text-white/40">
                {viewer.role === "admin" ? "Support team" : "Student"}
              </p>
            </div>
            <form action={signOutAction}>
              <button
                type="submit"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition hover:bg-white/10 hover:text-white"
                aria-label="Sign out"
                title="Sign out"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" x2="9" y1="12" y2="12" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-canvas/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:hidden">
          <Link
            href={viewer.role === "admin" ? "/admin" : "/dashboard"}
            className="flex items-center gap-2.5"
          >
            <BrandMark className="h-9 w-9" />
            <span className="leading-tight">
              <span className="block font-serif text-base text-ink-950">
                Northgate
              </span>
              <span className="block text-[9px] font-medium uppercase tracking-[0.18em] text-ink-400">
                Student support
              </span>
            </span>
          </Link>
          <MobileMenu viewer={viewer} />
        </header>

        {!isSupabaseConfigured ? (
          <div className="border-b border-gold-500/20 bg-gold-100/60 px-4 py-2 sm:px-6 lg:px-10">
            <p className="mx-auto flex max-w-[1180px] items-center gap-2 text-[11px] leading-relaxed text-gold-600">
              <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                <span className="font-semibold">Preview data.</span> These are
                sample requests for reviewing the interface — changes stay in
                this browser session.
              </span>
            </p>
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>

        <footer className="mx-auto w-full max-w-[1180px] px-4 pb-8 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-1 border-t border-line pt-5 text-[11px] text-ink-400 sm:flex-row sm:items-center sm:justify-between">
            <p>Northgate University · Student Support Services</p>
            <p>
              Request data is visible only to you and authorised support staff.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
