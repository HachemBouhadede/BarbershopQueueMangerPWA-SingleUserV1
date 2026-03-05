import { env } from "@/lib/env";
import type { JoinSource, QueueEntry } from "@/lib/queue-types";

type RpcError = {
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
};

async function callRpc<T>(name: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${env.supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: env.supabaseAnonKey,
      Authorization: `Bearer ${env.supabaseAnonKey}`
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as RpcError;
    throw new Error(error.message ?? `rpc_${name}_failed`);
  }

  return (await response.json()) as T;
}

export async function joinQueue(input: {
  shopSlug: string;
  fullName: string;
  deviceToken: string;
  joinSource: JoinSource;
}): Promise<QueueEntry> {
  return callRpc<QueueEntry>("join_queue", {
    p_shop_slug: input.shopSlug,
    p_full_name: input.fullName,
    p_device_token: input.deviceToken,
    p_join_source: input.joinSource
  });
}

export async function getActiveEntry(input: {
  shopSlug: string;
  deviceToken: string;
}): Promise<QueueEntry | null> {
  const entry = await callRpc<QueueEntry | null>("get_active_entry", {
    p_shop_slug: input.shopSlug,
    p_device_token: input.deviceToken
  });

  if (!entry || !entry.id) {
    return null;
  }

  return entry;
}
