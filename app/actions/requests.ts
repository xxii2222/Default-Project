"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getViewer, createRequest, addRequestMessage, changeRequestStatus, getRequestDetail } from "@/lib/data";
import { isCategory, isStatus } from "@/lib/constants";
import type { ActionState } from "@/lib/types";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function revalidateRequest(requestId: string) {
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath(`/requests/${requestId}`);
  revalidatePath(`/admin/requests/${requestId}`);
}

export async function createRequestAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in?next=%2Frequests%2Fnew");
  if (viewer.role !== "student") {
    return { ok: false, message: "Only student accounts can submit requests." };
  }

  const category = value(formData, "category");
  const subject = value(formData, "subject");
  const description = String(formData.get("description") ?? "").trim();
  const fieldValues = { category, subject, description };

  const errors: Record<string, string> = {};
  if (!isCategory(category)) {
    errors.category = "Choose the area that best matches your question.";
  }
  if (subject.length < 6) {
    errors.subject = "Add a short title of at least 6 characters.";
  } else if (subject.length > 120) {
    errors.subject = "Keep the title under 120 characters.";
  }
  if (description.length < 20) {
    errors.description = "Add at least 20 characters so we can help.";
  } else if (description.length > 5000) {
    errors.description = "Keep the details under 5,000 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, fieldValues };
  }

  let requestId: string;
  try {
    const request = await createRequest({
      ownerId: viewer.id,
      category: isCategory(category) ? category : "other",
      subject,
      description,
    });
    if (!request) throw new Error("Could not create the request.");
    requestId = request.id;
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      fieldValues,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");
  redirect(`/requests/${requestId}?created=1`);
}

export async function postUpdateAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");

  const requestId = value(formData, "request_id");
  const body = String(formData.get("body") ?? "").trim();
  const isInternal = formData.get("is_internal") === "on";
  const nextStatus = value(formData, "status");

  if (!requestId) return { ok: false, message: "Missing request." };
  if (body.length < 2) {
    return {
      ok: false,
      errors: { body: "Write a short message before sending." },
    };
  }
  if (body.length > 4000) {
    return {
      ok: false,
      errors: { body: "Keep messages under 4,000 characters." },
    };
  }
  if (isInternal && viewer.role !== "admin") {
    return { ok: false, message: "Only staff can post internal notes." };
  }

  // Re-check access through the same row-level rules used for reads.
  const detail = await getRequestDetail(requestId, viewer);
  if (!detail) {
    return { ok: false, message: "You do not have access to this request." };
  }
  if (viewer.role !== "admin" && detail.status === "resolved") {
    return {
      ok: false,
      message: "This request is resolved. Please open a new request.",
    };
  }

  try {
    await addRequestMessage({ requestId, author: viewer, body, isInternal });

    if (
      viewer.role === "admin" &&
      nextStatus &&
      isStatus(nextStatus) &&
      nextStatus !== detail.status
    ) {
      await changeRequestStatus({
        requestId,
        status: nextStatus,
        viewer,
      });
    }
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "Your message could not be saved. Please try again.",
    };
  }

  revalidateRequest(requestId);
  return {
    ok: true,
    message: isInternal ? "Internal note added." : "Update posted.",
  };
}

export async function updateStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");

  if (viewer.role !== "admin") {
    return { ok: false, message: "Only support staff can change a status." };
  }

  const requestId = value(formData, "request_id");
  const status = value(formData, "status");

  if (!requestId || !isStatus(status)) {
    return { ok: false, message: "Choose a valid status." };
  }

  try {
    await changeRequestStatus({ requestId, status, viewer });
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "The status could not be updated.",
    };
  }

  revalidateRequest(requestId);
  return { ok: true, message: "Status updated." };
}
