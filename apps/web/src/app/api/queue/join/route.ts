import { NextResponse } from "next/server";
import { joinQueue } from "@/lib/supabase-rpc";
import type { JoinSource } from "@/lib/queue-types";

type JoinBody = {
  fullName?: string;
  deviceToken?: string;
  joinSource?: JoinSource;
  shopSlug?: string;
};

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as JoinBody;

  const fullName = body.fullName?.trim();
  const deviceToken = body.deviceToken?.trim();
  const joinSource = body.joinSource ?? "remote";
  const shopSlug = body.shopSlug ?? "default";

  if (!fullName) {
    return badRequest("fullName is required");
  }

  if (!deviceToken || deviceToken.length < 12) {
    return badRequest("deviceToken must be at least 12 chars");
  }

  if (joinSource !== "remote" && joinSource !== "local") {
    return badRequest("joinSource must be remote or local");
  }

  try {
    const entry = await joinQueue({ fullName, deviceToken, joinSource, shopSlug });
    return NextResponse.json({ entry }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "join_failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
