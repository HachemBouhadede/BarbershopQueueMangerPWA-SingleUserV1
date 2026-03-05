import type { QueueEntry } from "@/lib/queue-types";

export type AdminQueueSnapshot = {
  shopId: string;
  pending: QueueEntry[];
  approved: QueueEntry[];
  serving: QueueEntry | null;
  completedRecent: QueueEntry[];
};

type ApiError = { error?: string };

async function postAdmin<T>(url: string, adminPin: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-pin": adminPin
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as ApiError;
    throw new Error(error.error ?? `admin_request_failed:${url}`);
  }

  return (await response.json()) as T;
}

export async function fetchAdminSnapshot(adminPin: string, shopSlug = "default"): Promise<AdminQueueSnapshot> {
  return postAdmin<AdminQueueSnapshot>("/api/admin/queue/snapshot", adminPin, { shopSlug });
}

export async function runAdminAction(input: {
  adminPin: string;
  action: "approve" | "serve" | "complete" | "delete";
  entryId: string;
  shopSlug?: string;
  confirmDelete?: boolean;
}): Promise<void> {
  await postAdmin<{ ok?: boolean }>("/api/admin/queue/action", input.adminPin, {
    action: input.action,
    entryId: input.entryId,
    shopSlug: input.shopSlug ?? "default",
    confirmDelete: input.confirmDelete ?? false
  });
}
