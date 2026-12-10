import type { Metadata } from "next";
import {
  CheckCircle2,
  Clock3,
  Inbox,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AdminFilters } from "@/components/admin-filters";
import { AdminQueueTable } from "@/components/admin-queue-table";
import { requireAdmin } from "@/lib/auth";
import { getAdminStats, listAdminRequests } from "@/lib/data";
import { isCategory, isStatus } from "@/lib/constants";
import type { AdminFilters as Filters } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Support queue" };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const params = await searchParams;

  const q = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const statusParam = typeof params.status === "string" ? params.status : "all";
  const categoryParam =
    typeof params.category === "string" ? params.category : "all";
  const sortParam =
    params.sort === "newest" || params.sort === "oldest"
      ? params.sort
      : "updated";

  const status = isStatus(statusParam) ? statusParam : "all";
  const category = isCategory(categoryParam) ? categoryParam : "all";

  const filters: Filters = { q, status, category, sort: sortParam };

  const [stats, requests] = await Promise.all([
    getAdminStats(),
    listAdminRequests(filters),
  ]);

  const filtered = Boolean(q) || status !== "all" || category !== "all";

  const statCards = [
    {
      label: "Needs triage",
      value: stats.submitted,
      icon: Inbox,
      tone: "gold" as const,
      hint: "Awaiting first review",
    },
    {
      label: "In review",
      value: stats.inReview,
      icon: Clock3,
      tone: "review" as const,
      hint: "Being worked on",
    },
    {
      label: "Waiting on student",
      value: stats.waiting,
      icon: MessageCircle,
      tone: "waiting" as const,
      hint: "Student action needed",
    },
    {
      label: "Resolved",
      value: stats.resolved,
      icon: CheckCircle2,
      tone: "resolved" as const,
      hint: "Closed this term",
    },
  ];

  return (
    <div className="animate-rise">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            Support team · admin
          </p>
          <h1 className="display mt-2 text-[2.2rem] leading-[1.1] text-ink-950 sm:text-[2.6rem]">
            Support queue
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-500">
            Triage new requests, reply to students and keep every status up to
            date. Changes are visible to the student immediately.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] text-ink-500 sm:self-auto">
          <span className="h-1.5 w-1.5 rounded-full bg-status-resolved-fg" />
          {stats.total} requests in the system
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={cn(
              "rounded-xl border p-3.5",
              card.tone === "gold" && card.value > 0
                ? "border-gold-500/30 bg-gold-100/50"
                : card.tone === "waiting" && card.value > 0
                  ? "border-status-waiting-fg/20 bg-status-waiting-bg/40"
                  : "border-line bg-paper",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
                {card.label}
              </span>
              <card.icon
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  card.tone === "gold" && "text-gold-600",
                  card.tone === "review" && "text-status-review-fg",
                  card.tone === "waiting" && "text-status-waiting-fg",
                  card.tone === "resolved" && "text-status-resolved-fg",
                )}
                aria-hidden="true"
              />
            </div>
            <p className="mt-1.5 font-serif text-2xl leading-none text-ink-950">
              {card.value}
            </p>
            <p className="mt-1.5 text-[10px] text-ink-400">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <AdminFilters
          stats={stats}
          status={status}
          category={category}
          sort={sortParam}
          query={q}
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 px-1">
        <p className="text-[11px] text-ink-400">
          {requests.length} {requests.length === 1 ? "request" : "requests"}
          {filtered ? " matching your filters" : " in view"}
        </p>
        <p className="flex items-center gap-1.5 text-[10.5px] text-ink-300">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Newest activity first
        </p>
      </div>

      <div className="surface mt-2 overflow-hidden">
        <AdminQueueTable requests={requests} filtered={filtered} />
      </div>

      <p className="mt-4 flex items-start gap-2 px-1 text-[10.5px] leading-relaxed text-ink-400">
        <ShieldCheck
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300"
          aria-hidden="true"
        />
        Students can only read their own requests. Admin access is enforced by
        row-level security in the database, not just hidden in the interface.
      </p>
    </div>
  );
}
