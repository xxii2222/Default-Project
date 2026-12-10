import Link from "next/link";
import { BrandMark, buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <div className="w-full max-w-md text-center">
        <div className="mb-6 flex justify-center">
          <BrandMark className="h-12 w-12" />
        </div>
        <p className="eyebrow">404 · Not found</p>
        <h1 className="display mt-2 text-3xl text-ink-950">
          We couldn’t find that page
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          The request may have been moved, or you may not have access to it.
          Requests are only visible to their owner and the support team.
        </p>
        <Link href="/" className={buttonClass("primary", "md", "mt-6")}>
          Back to your dashboard
        </Link>
      </div>
    </div>
  );
}
