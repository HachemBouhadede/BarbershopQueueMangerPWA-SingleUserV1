import { NextResponse } from "next/server";
import { getActiveEntry } from "@/lib/supabase-rpc";

type ActiveBody = {
  deviceToken?: string;
  shopSlug?: string;
};

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as ActiveBody;

  const deviceToken = body.deviceToken?.trim();
  const shopSlug = body.shopSlug ?? "default";

  if (!deviceToken || deviceToken.length < 12) {
    return badRequest("deviceToken must be at least 12 chars");
  }

  try {
    const entry = await getActiveEntry({ deviceToken, shopSlug });
    return NextResponse.json({ entry }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "active_lookup_failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
