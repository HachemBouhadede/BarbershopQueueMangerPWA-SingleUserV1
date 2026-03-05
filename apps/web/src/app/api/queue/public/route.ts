import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import type { QueueEntry } from "@/lib/queue-types";

type ShopRow = { id: string };

type PublicQueuePayload = {
  shopSlug?: string;
};

async function supabaseGet<T>(path: string, query: URLSearchParams): Promise<T> {
  const response = await fetch(`${env.supabaseUrl}/rest/v1/${path}?${query.toString()}`, {
    method: "GET",
    headers: {
      apikey: env.supabaseAnonKey,
      Authorization: `Bearer ${env.supabaseAnonKey}`
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`supabase_get_failed:${path}`);
  }

  return (await response.json()) as T;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as PublicQueuePayload;
  const shopSlug = (body.shopSlug ?? "default").trim();

  if (!shopSlug) {
    return NextResponse.json({ error: "shopSlug is required" }, { status: 400 });
  }

  try {
    const shopQuery = new URLSearchParams({
      select: "id",
      slug: `eq.${shopSlug}`,
      limit: "1"
    });

    const shops = await supabaseGet<ShopRow[]>("shops", shopQuery);
    const shopId = shops[0]?.id;

    if (!shopId) {
      return NextResponse.json({ error: "shop_not_found" }, { status: 404 });
    }

    const queueQuery = new URLSearchParams({
      select: "id,shop_id,full_name,device_token_hash,status,approved_at,serving_at,completed_at,created_at,updated_at,join_source",
      shop_id: `eq.${shopId}`,
      status: "in.(approved,serving)",
      order: "created_at.asc"
    });

    const rows = await supabaseGet<QueueEntry[]>("queue_entries", queueQuery);
    const serving = rows.find((entry) => entry.status === "serving") ?? null;
    const waiting = rows.filter((entry) => entry.status === "approved");

    return NextResponse.json({ serving, waiting, totalVisible: rows.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "public_queue_fetch_failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
