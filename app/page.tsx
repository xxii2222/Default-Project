import { redirect } from "next/navigation";
import { getViewer } from "@/lib/data";

export default async function HomePage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");
  redirect(viewer.role === "admin" ? "/admin" : "/dashboard");
}
