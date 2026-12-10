import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FlaskConical } from "lucide-react";
import { SignInForm } from "@/components/auth-forms";
import { Avatar, Badge, BrandMark } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { demoSignInAction } from "@/app/actions/auth";
import { DEMO_ACCOUNTS } from "@/lib/demo";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getViewer } from "@/lib/data";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role === "admin" ? "/admin" : "/dashboard");

  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <div>
      <div className="mb-8 flex items-center gap-2.5 lg:hidden">
        <BrandMark />
        <span className="font-serif text-lg text-ink-950">Northgate</span>
      </div>

      <p className="eyebrow">Student & staff portal</p>
      <h2 className="display mt-2 text-[2.1rem] leading-tight text-ink-950">
        Welcome back
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-500">
        Sign in to track your requests or pick up the support queue.
      </p>

      <div className="mt-8">
        <SignInForm next={next} />
      </div>

      {!isSupabaseConfigured ? (
        <div className="mt-9">
          <div className="rule-label">Preview sample accounts</div>
          <div className="mt-4 rounded-xl border border-sand-200 bg-sand-50/80 p-3">
            <p className="flex items-center gap-1.5 px-1 pb-2 text-[11px] font-medium text-ink-400">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Preview data is on. Choose an account to explore the portal.
            </p>
            <div className="space-y-1">
              {DEMO_ACCOUNTS.map((account) => (
                <form key={account.id} action={demoSignInAction}>
                  <input type="hidden" name="user_id" value={account.id} />
                  <button
                    type="submit"
                    className="group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-white"
                  >
                    <Avatar
                      name={account.fullName}
                      size="sm"
                      tone={account.role === "admin" ? "gold" : "brand"}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-900">
                        {account.fullName}
                        <Badge
                          className={
                            account.role === "admin"
                              ? "bg-gold-100 text-gold-600 ring-gold-500/20"
                              : "bg-brand-50 text-brand-700 ring-brand-200"
                          }
                        >
                          {account.label}
                        </Badge>
                      </span>
                      <span className="block truncate text-[11px] text-ink-400">
                        {account.blurb}
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-700" />
                  </button>
                </form>
              ))}
            </div>
            <p className="border-t border-sand-200 px-1 pb-0.5 pt-2.5 text-[10.5px] leading-relaxed text-ink-400">
              Demo password for every account:{" "}
              <span className="font-mono font-medium text-ink-700">
                Demo1234!
              </span>
            </p>
          </div>
        </div>
      ) : null}

      <p className="mt-8 text-center text-[11px] leading-relaxed text-ink-400">
        Trouble signing in?{" "}
        <a
          href="mailto:support@northgate.edu"
          className="font-medium text-ink-500 underline-offset-2 hover:text-brand-800 hover:underline"
        >
          Contact the support desk
        </a>
      </p>
    </div>
  );
}
