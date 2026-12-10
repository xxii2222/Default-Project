import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Inbox,
  MessageCircle,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { RequestCard } from "@/components/request-card";
import { CategoryIcon } from "@/components/category";
import { buttonClass, EmptyState } from "@/components/ui";
import { requireViewer } from "@/lib/auth";
import { getStudentRequests, getStudentStats } from "@/lib/data";
import { CATEGORIES, OPEN_STATUSES } from "@/lib/constants";
import { cn, firstName, greeting, longDate, pluralise } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

const QUICK_LINKS = ["it", "financial_aid", "enrollment"] as const;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const viewer = await requireViewer();
  if (viewer.role === "admin") redirect("/admin");

  const params = await searchParams;
  const filter = params.filter === "resolved" ? "resolved" : "open";

  const [requests, stats] = await Promise.all([
    getStudentRequests(viewer.id),
    getStudentStats(viewer.id),
  ]);

  const visible = requests.filter((request) =>
    filter === "resolved"
      ? request.status === "resolved"
      : OPEN_STATUSES.includes(request.status),
  );

  const waitingRequest = requests.find(
    (request) => request.status === "waiting_on_student",
  );

  const openCount = requests.filter((request) =>
    OPEN_STATUSES.includes(request.status),
  ).length;
  const resolvedCount = requests.filter(
    (request) => request.status === "resolved",
  ).length;

  return (
    <div className="animate-rise">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{longDate()}</p>
          <h1 className="display mt-2 text-[2.2rem] leading-[1.1] text-ink-950 sm:text-[2.6rem]">
            {greeting()}, {firstName(viewer.fullName)}.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-500">
            Here’s what’s happening with your support requests. We’ll keep this
            page up to date as the team replies.
          </p>
        </div>
        <Link
          href="/requests/new"
          className={buttonClass("primary", "lg", "shrink-0")}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New request
        </Link>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl bg-brand-900 p-5 text-white shadow-card">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border border-white/10"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-white/50">
              Open requests
            </span>
            <Inbox className="h-4 w-4 text-gold-500" aria-hidden="true" />
          </div>
          <p className="mt-3 font-serif text-[2.1rem] leading-none">
            {stats.open}
          </p>
          <p className="mt-2 text-[11.5px] text-white/50">
            {stats.submitted > 0
              ? `${stats.submitted} awaiting first review`
              : "Everything has been picked up"}
          </p>
        </div>

        <div
          className={cn(
            "rounded-2xl border p-5 shadow-card",
            stats.waitingOnStudent > 0
              ? "border-status-waiting-fg/25 bg-status-waiting-bg/60"
              : "border-line bg-paper",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-ink-500">
              Waiting on you
            </span>
            <MessageCircle
              className={cn(
                "h-4 w-4",
                stats.waitingOnStudent > 0
                  ? "text-status-waiting-fg"
                  : "text-ink-300",
              )}
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-serif text-[2.1rem] leading-none text-ink-950">
            {stats.waitingOnStudent}
          </p>
          <p className="mt-2 text-[11.5px] text-ink-400">
            {stats.waitingOnStudent > 0
              ? "The team needs a reply from you"
              : "No replies needed right now"}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-ink-500">
              Resolved
            </span>
            <CheckCircle2
              className="h-4 w-4 text-status-resolved-fg"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-serif text-[2.1rem] leading-none text-ink-950">
            {stats.resolved}
          </p>
          <p className="mt-2 text-[11.5px] text-ink-400">
            This academic year
          </p>
        </div>
      </div>

      {waitingRequest ? (
        <Link
          href={`/requests/${waitingRequest.id}`}
          className="group mt-4 flex items-center gap-3 rounded-xl border border-status-waiting-fg/20 bg-status-waiting-bg/70 px-4 py-3 transition hover:border-status-waiting-fg/40"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/70 text-status-waiting-fg">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-status-waiting-fg">
            <span className="font-semibold">Your reply is needed</span> on{" "}
            <span className="font-medium">{waitingRequest.reference}</span> —{" "}
            {waitingRequest.subject}
          </p>
          <ArrowRight className="h-4 w-4 shrink-0 text-status-waiting-fg transition group-hover:translate-x-0.5" />
        </Link>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h2 className="font-serif text-xl text-ink-950">Your requests</h2>
              <span className="text-xs text-ink-400">
                {requests.length} total
              </span>
            </div>

            <div
              className="flex rounded-lg border border-line bg-paper p-0.5"
              role="tablist"
              aria-label="Filter requests"
            >
              <Link
                href="/dashboard?filter=open"
                role="tab"
                aria-selected={filter === "open"}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[12px] font-medium transition",
                  filter === "open"
                    ? "bg-brand-800 text-white"
                    : "text-ink-500 hover:text-ink-900",
                )}
              >
                Open · {openCount}
              </Link>
              <Link
                href="/dashboard?filter=resolved"
                role="tab"
                aria-selected={filter === "resolved"}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[12px] font-medium transition",
                  filter === "resolved"
                    ? "bg-brand-800 text-white"
                    : "text-ink-500 hover:text-ink-900",
                )}
              >
                Resolved · {resolvedCount}
              </Link>
            </div>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {visible.length > 0 ? (
              visible.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))
            ) : (
              <div className="surface">
                <EmptyState
                  icon={
                    filter === "resolved" ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Inbox className="h-5 w-5" />
                    )
                  }
                  title={
                    filter === "resolved"
                      ? "No resolved requests yet"
                      : "Nothing open right now"
                  }
                  description={
                    filter === "resolved"
                      ? "When a request is completed it will move here, along with the full conversation."
                      : "When you need a hand with academics, billing, IT or anything else, start a request and we’ll take it from there."
                  }
                  action={
                    <Link
                      href="/requests/new"
                      className={buttonClass("primary", "sm")}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Start a request
                    </Link>
                  }
                />
              </div>
            )}
          </div>

          {requests.length > 0 ? (
            <p className="mt-3 px-1 text-[11px] text-ink-400">
              Showing {visible.length} of {requests.length}{" "}
              {pluralise(requests.length, "request")} · most recently updated
              first
            </p>
          ) : null}
        </section>

        <aside className="space-y-4">
          <div className="surface p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold-500" aria-hidden="true" />
              <h2 className="text-[13px] font-semibold text-ink-900">
                Start with a topic
              </h2>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-400">
              The most common requests from students this term.
            </p>
            <div className="mt-3 divide-y divide-line">
              {QUICK_LINKS.map((category) => (
                <Link
                  key={category}
                  href={`/requests/new?category=${category}`}
                  className="group flex items-center gap-3 py-2.5"
                >
                  <CategoryIcon category={category} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-medium text-ink-900 group-hover:text-brand-800">
                      {CATEGORIES.find((entry) => entry.value === category)?.label}
                    </span>
                    <span className="block truncate text-[10.5px] text-ink-400">
                      {
                        CATEGORIES.find((entry) => entry.value === category)
                          ?.description
                      }
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-300 group-hover:text-brand-700" />
                </Link>
              ))}
            </div>
          </div>

          <div className="surface p-5">
            <h2 className="text-[13px] font-semibold text-ink-900">
              What happens next
            </h2>
            <ol className="mt-3 space-y-3.5">
              {[
                {
                  title: "We triage your request",
                  body: "It reaches the right team, usually within one working day.",
                },
                {
                  title: "A named adviser replies",
                  body: "You’ll see every update in the request thread.",
                },
                {
                  title: "You reply, we resolve",
                  body: "When it’s sorted, the request moves to resolved.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50 text-[10px] font-semibold text-brand-800">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[12px] font-medium text-ink-900">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-400">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-line bg-sand-100/70 p-5">
            <div className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-ink-500" aria-hidden="true" />
              <h2 className="text-[13px] font-semibold text-ink-900">
                Support desk hours
              </h2>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-500">
              Monday–Friday, 8am–6pm. Most requests are answered within one
              working day.
            </p>
            <a
              href="tel:+15550142"
              className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-brand-800 hover:text-brand-900"
            >
              <Phone className="h-3 w-3" aria-hidden="true" />
              +1 (555) 0142
            </a>
          </div>

          <div className="flex items-start gap-2.5 px-1 text-[10.5px] leading-relaxed text-ink-400">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300"
              aria-hidden="true"
            />
            Your request details are private to you and the support team.
          </div>
        </aside>
      </div>
    </div>
  );
}
