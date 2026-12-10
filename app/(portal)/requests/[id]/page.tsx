import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { RequestDetailView } from "@/components/request-detail";
import { requireViewer } from "@/lib/auth";
import { getRequestDetail } from "@/lib/data";

export const metadata: Metadata = { title: "Request" };

export default async function StudentRequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const viewer = await requireViewer();
  const { id } = await params;
  const query = await searchParams;

  const request = await getRequestDetail(id, viewer);
  if (!request) notFound();

  if (viewer.role === "admin") {
    redirect(`/admin/requests/${id}`);
  }

  return (
    <RequestDetailView
      viewer={viewer}
      request={request}
      justCreated={query.created === "1"}
    />
  );
}
