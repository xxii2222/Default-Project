import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequestDetailView } from "@/components/request-detail";
import { requireAdmin } from "@/lib/auth";
import { getRequestDetail } from "@/lib/data";

export const metadata: Metadata = { title: "Request" };

export default async function AdminRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireAdmin();
  const { id } = await params;

  const request = await getRequestDetail(id, viewer);
  if (!request) notFound();

  return <RequestDetailView viewer={viewer} request={request} />;
}
