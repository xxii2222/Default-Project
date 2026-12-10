import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { SignUpForm } from "@/components/auth-forms";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getViewer } from "@/lib/data";
import { BrandMark } from "@/components/ui";

export const metadata: Metadata = { title: "Create account" };

export default async function SignUpPage() {
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role === "admin" ? "/admin" : "/dashboard");

  return (
    <div>
      <div className="mb-8 flex items-center gap-2.5 lg:hidden">
        <BrandMark />
        <span className="font-serif text-lg text-ink-950">Northgate</span>
      </div>

      <p className="eyebrow">New student account</p>
      <h2 className="display mt-2 text-[2.1rem] leading-tight text-ink-950">
        Create your account
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-500">
        Use your university email so we can match you to your student record.
      </p>

      <div className="mt-7">
        <SignUpForm />
      </div>

      <div className="mt-7 flex gap-2.5 rounded-xl border border-line bg-paper/60 px-3.5 py-3">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-brand-700"
          aria-hidden="true"
        />
        <p className="text-[11.5px] leading-relaxed text-ink-400">
          Student accounts are created here. Staff access is provisioned by the
          support team and limited to the admin role.
          {!isSupabaseConfigured ? (
            <>
              {" "}
              In preview mode, new accounts stay in this browser session only.
            </>
          ) : null}
        </p>
      </div>

      <p className="mt-6 text-center text-[11px] text-ink-400">
        Prefer to look around first?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-ink-500 underline-offset-2 hover:text-brand-800 hover:underline"
        >
          Use a sample account
        </Link>
      </p>
    </div>
  );
}
