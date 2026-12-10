import type { Metadata } from "next";
import { CalendarClock, Check, LifeBuoy, ShieldCheck } from "lucide-react";
import { Breadcrumb } from "@/components/portal-nav";
import { NewRequestForm } from "@/components/new-request-form";
import { requireStudent } from "@/lib/auth";
import { CATEGORY_MAP, RESPONSE_TARGETS, isCategory } from "@/lib/constants";
import { firstName } from "@/lib/utils";

export const metadata: Metadata = { title: "New request" };

const CHECKS = [
  "Check the request thread from your previous tickets — we may have answered it already.",
  "Have your student ID, course code or payment reference to hand.",
  "Include what you have already tried, and any deadline you are working towards.",
];

export default async function NewRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const viewer = await requireStudent();
  const params = await searchParams;
  const defaultCategory = isCategory(params.category) ? params.category : "academic";
  const target = RESPONSE_TARGETS[defaultCategory];

  return (
    <div className="animate-rise">
      <Breadcrumb
        items={[{ label: "Overview", href: "/dashboard" }, { label: "New request" }]}
      />

      <div className="max-w-2xl">
        <p className="eyebrow">Student support · new request</p>
        <h1 className="display mt-2 text-[2.2rem] leading-[1.1] text-ink-950 sm:text-[2.6rem]">
          Tell us what you need, {firstName(viewer.fullName)}.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          A few clear details help us route your request to the right person the
          first time. You’ll get a reference number as soon as you submit.
        </p>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_288px]">
        <NewRequestForm defaultCategory={defaultCategory} />

        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <div className="surface p-5">
            <h2 className="text-[13px] font-semibold text-ink-900">
              A faster answer
            </h2>
            <ul className="mt-3 space-y-3">
              {CHECKS.map((check) => (
                <li key={check} className="flex gap-2.5">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <p className="text-[11.5px] leading-relaxed text-ink-500">
                    {check}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface p-5">
            <div className="flex items-center gap-2">
              <CalendarClock
                className="h-4 w-4 text-ink-400"
                aria-hidden="true"
              />
              <h2 className="text-[13px] font-semibold text-ink-900">
                Typical response time
              </h2>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
              For{" "}
              <span className="font-semibold text-ink-900">
                {CATEGORY_MAP[defaultCategory].label}
              </span>
              , the support team aims to reply within{" "}
              <span className="font-semibold text-ink-900">{target}</span>.
            </p>
            <div className="mt-3 divide-y divide-line border-t border-line pt-1 text-[11px]">
              {(["it", "academic", "financial_aid"] as const).map((category) => (
                <div
                  key={category}
                  className="flex items-center justify-between py-1.5"
                >
                  <span className="text-ink-400">
                    {CATEGORY_MAP[category].label}
                  </span>
                  <span className="font-medium text-ink-700">
                    {RESPONSE_TARGETS[category]}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-ink-400">
              Times are targets, not guarantees — urgent deadline cases are
              prioritised.
            </p>
          </div>

          <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-5">
            <div className="flex items-center gap-2">
              <LifeBuoy className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <h2 className="text-[13px] font-semibold text-brand-900">
                Need to talk it through?
              </h2>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-500">
              Call the support desk on{" "}
              <a
                href="tel:+15550142"
                className="font-semibold text-brand-800 hover:underline"
              >
                +1 (555) 0142
              </a>{" "}
              or email{" "}
              <a
                href="mailto:support@northgate.edu"
                className="font-semibold text-brand-800 hover:underline"
              >
                support@northgate.edu
              </a>
              .
            </p>
          </div>

          <div className="flex items-start gap-2.5 px-1 text-[10.5px] leading-relaxed text-ink-400">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300"
              aria-hidden="true"
            />
            Only you and authorised support staff can read this request.
          </div>
        </aside>
      </div>
    </div>
  );
}
