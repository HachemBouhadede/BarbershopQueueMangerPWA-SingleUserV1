import "server-only";
import type { QueueEntry } from "@/lib/queue-types";
import { serverEnv } from "@/lib/server-env";

type ShopRow = { id: string; slug: string };

type SupabaseError = { message?: string };

type QueueSnapshot = {
  shopId: string;
  pending: QueueEntry[];
  approved: QueueEntry[];
  serving: QueueEntry | null;
  completedRecent: QueueEntry[];
};

async function supabaseGet<T>(path: string, query: URLSearchParams): Promise<T> {
  const response = await fetch(`${serverEnv.supabaseUrl}/rest/v1/${path}?${query.toString()}`, {
    method: "GET",
    headers: {
      apikey: serverEnv.supabaseServiceRoleKey,
      Authorization: `Bearer ${serverEnv.supabaseServiceRoleKey}`
    },
    cache: "no-store"
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as SupabaseError;
    throw new Error(error.message ?? `supabase_get_failed:${path}`);
  }

  return (await response.json()) as T;
}

async function supabasePatch<T>(path: string, query: URLSearchParams, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${serverEnv.supabaseUrl}/rest/v1/${path}?${query.toString()}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=representation",
      apikey: serverEnv.supabaseServiceRoleKey,
      Authorization: `Bearer ${serverEnv.supabaseServiceRoleKey}`
    },
    body: JSON.stringify(body),
    cache: "no-store"
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as SupabaseError;
    throw new Error(error.message ?? `supabase_patch_failed:${path}`);
  }

  return (await response.json()) as T;
}

async function supabaseDelete(path: string, query: URLSearchParams): Promise<void> {
  const response = await fetch(`${serverEnv.supabaseUrl}/rest/v1/${path}?${query.toString()}`, {
    method: "DELETE",
    headers: {
      apikey: serverEnv.supabaseServiceRoleKey,
      Authorization: `Bearer ${serverEnv.supabaseServiceRoleKey}`
    },
    cache: "no-store"
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as SupabaseError;
    throw new Error(error.message ?? `supabase_delete_failed:${path}`);
  }
}

export async function getShopIdBySlug(shopSlug: string): Promise<string> {
  const query = new URLSearchParams({
    select: "id,slug",
    slug: `eq.${shopSlug}`,
    limit: "1"
  });

  const rows = await supabaseGet<ShopRow[]>("shops", query);
  const shopId = rows[0]?.id;
  if (!shopId) {
    throw new Error("shop_not_found");
  }

  return shopId;
}

export async function fetchAdminQueueSnapshot(shopSlug: string): Promise<QueueSnapshot> {
  const shopId = await getShopIdBySlug(shopSlug);

  const query = new URLSearchParams({
    select: "id,shop_id,full_name,device_token_hash,status,approved_at,serving_at,completed_at,created_at,updated_at,join_source",
    shop_id: `eq.${shopId}`,
    order: "created_at.asc"
  });

  const rows = await supabaseGet<QueueEntry[]>("queue_entries", query);

  return {
    shopId,
    pending: rows.filter((entry) => entry.status === "pending"),
    approved: rows.filter((entry) => entry.status === "approved"),
    serving: rows.find((entry) => entry.status === "serving") ?? null,
    completedRecent: rows.filter((entry) => entry.status === "completed").slice(-10).reverse()
  };
}

export async function updateEntryStatus(entryId: string, status: QueueEntry["status"]): Promise<QueueEntry> {
  const query = new URLSearchParams({
    id: `eq.${entryId}`,
    select: "id,shop_id,full_name,device_token_hash,status,approved_at,serving_at,completed_at,created_at,updated_at,join_source"
  });

  const body: Record<string, unknown> = { status };
  const rows = await supabasePatch<QueueEntry[]>("queue_entries", query, body);
  const row = rows[0];
  if (!row) {
    throw new Error("entry_not_found");
  }

  return row;
}

export async function getEntryById(entryId: string): Promise<QueueEntry | null> {
  const query = new URLSearchParams({
    id: `eq.${entryId}`,
    select: "id,shop_id,full_name,device_token_hash,status,approved_at,serving_at,completed_at,created_at,updated_at,join_source",
    limit: "1"
  });

  const rows = await supabaseGet<QueueEntry[]>("queue_entries", query);
  return rows[0] ?? null;
}

export async function deleteEntry(entryId: string): Promise<void> {
  const query = new URLSearchParams({ id: `eq.${entryId}` });
  await supabaseDelete("queue_entries", query);
}
