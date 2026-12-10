import Link from "next/link";
import type { ReactNode } from "react";
import {
  Clock,
  Inbox,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/ui";

const FEATURES = [
  {
    icon: Inbox,
    title: "Every question in one place",
    body: "Admissions, billing, IT, housing — one thread with the right team.",
  },
  {
    icon: Clock,
    title: "Progress you can follow",
    body: "See when your request is picked up and what happens next.",
  },
  {
    icon: ShieldCheck,
    title: "Private to you and your adviser",
    body: "Your details stay between you and the student support team.",
  },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.02fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-brand-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 12%, rgba(207,146,47,0.22), transparent 38%), radial-gradient(circle at 88% 78%, rgba(69,179,160,0.18), transparent 42%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-1/3 h-[520px] w-[520px] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 h-[380px] w-[380px] rounded-full border border-white/10"
        />

        <Link href="/sign-in" className="relative flex items-center gap-3">
          <BrandMark />
          <span className="leading-tight">
            <span className="block font-serif text-lg tracking-tight">
              Northgate
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-white/50">
              Student support
            </span>
          </span>
        </Link>

        <div className="relative mt-14 max-w-lg">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-500">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Help without the runaround
          </p>
          <h1 className="display mt-5 text-[2.85rem] leading-[1.08] text-balance xl:text-[3.4rem]">
            A clear path to the help you need.
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/60">
            Ask once, then follow the conversation. Every request gets a
            reference, a status and a real person responsible for it.
          </p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-brand-200">
                  <feature.icon
                    className="h-[17px] w-[17px]"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white/90">
                    {feature.title}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-white/50">
                    {feature.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-14 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-500/15 text-gold-500">
              <Phone className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">Urgent and can’t wait?</p>
              <p className="mt-1 text-[13px] leading-relaxed text-white/55">
                Call the Student Support Desk, Mon–Fri 8am–6pm, on{" "}
                <span className="text-white/80">+1 (555) 0142</span>. For
                emergencies, contact campus safety on 911.
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="flex items-center justify-between border-b border-line px-5 py-4 lg:hidden">
          <Link href="/sign-in" className="flex items-center gap-2.5">
            <BrandMark className="h-9 w-9" />
            <span className="leading-tight">
              <span className="block font-serif text-base text-ink-950">
                Northgate
              </span>
              <span className="block text-[9px] font-medium uppercase tracking-[0.2em] text-ink-400">
                Student support
              </span>
            </span>
          </Link>
          <a
            href="mailto:support@northgate.edu"
            className="text-xs font-medium text-ink-500 hover:text-brand-800"
          >
            Need help?
          </a>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:py-14">
          <div className="w-full max-w-[420px] animate-rise">{children}</div>
        </main>

        <footer className="px-5 pb-6 text-center text-[11px] leading-relaxed text-ink-400 sm:px-8">
          Northgate University · Student Support Services ·{" "}
          <a
            href="mailto:support@northgate.edu"
            className="underline decoration-line-strong underline-offset-2 hover:text-ink-700"
          >
            support@northgate.edu
          </a>
        </footer>
      </div>
    </div>
  );
}
