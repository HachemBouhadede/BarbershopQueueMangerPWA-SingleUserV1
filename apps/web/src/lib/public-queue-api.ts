import type { QueueEntry } from "@/lib/queue-types";

type ApiError = { error?: string };

export type PublicQueueSnapshot = {
  serving: QueueEntry | null;
  waiting: QueueEntry[];
  totalVisible: number;
};

async function postJson<T>(url: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store"
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as ApiError;
    throw new Error(error.error ?? `request_failed:${url}`);
  }

  return (await response.json()) as T;
}

export async function fetchPublicQueue(shopSlug = "default"): Promise<PublicQueueSnapshot> {
  return postJson<PublicQueueSnapshot>("/api/queue/public", { shopSlug });
}

export async function joinPublicQueue(input: {
  fullName: string;
  deviceToken: string;
  shopSlug?: string;
}): Promise<QueueEntry> {
  const data = await postJson<{ entry: QueueEntry }>("/api/queue/join", {
    fullName: input.fullName,
    deviceToken: input.deviceToken,
    joinSource: "remote",
    shopSlug: input.shopSlug ?? "default"
  });

  return data.entry;
}

export async function fetchActiveEntry(input: {
  deviceToken: string;
  shopSlug?: string;
}): Promise<QueueEntry | null> {
  const data = await postJson<{ entry: QueueEntry | null }>("/api/queue/active", {
    deviceToken: input.deviceToken,
    shopSlug: input.shopSlug ?? "default"
  });

  return data.entry;
}
