import { NextResponse } from "next/server";
import { validateAdminPin } from "@/lib/admin-auth";
import { fetchAdminQueueSnapshot } from "@/lib/supabase-admin";

type SnapshotBody = {
  shopSlug?: string;
};

export async function POST(request: Request) {
  const unauthorized = validateAdminPin(request);
  if (unauthorized) {
    return unauthorized;
  }

  const body = (await request.json().catch(() => ({}))) as SnapshotBody;
  const shopSlug = (body.shopSlug ?? "default").trim();

  if (!shopSlug) {
    return NextResponse.json({ error: "shopSlug is required" }, { status: 400 });
  }

  try {
    const snapshot = await fetchAdminQueueSnapshot(shopSlug);
    return NextResponse.json(snapshot, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "admin_snapshot_failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
