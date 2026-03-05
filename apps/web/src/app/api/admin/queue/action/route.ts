import { NextResponse } from "next/server";
import { validateAdminPin } from "@/lib/admin-auth";
import { deleteEntry, fetchAdminQueueSnapshot, getEntryById, updateEntryStatus } from "@/lib/supabase-admin";
import type { QueueStatus } from "@/lib/queue-types";

type ActionBody = {
  action?: "approve" | "serve" | "complete" | "delete";
  entryId?: string;
  shopSlug?: string;
  confirmDelete?: boolean;
};

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

const STATUS_BY_ACTION: Record<"approve" | "serve" | "complete", QueueStatus> = {
  approve: "approved",
  serve: "serving",
  complete: "completed"
};

export async function POST(request: Request) {
  const unauthorized = validateAdminPin(request);
  if (unauthorized) {
    return unauthorized;
  }

  const body = (await request.json().catch(() => ({}))) as ActionBody;
  const action = body.action;
  const entryId = body.entryId?.trim();
  const shopSlug = body.shopSlug?.trim() || "default";

  if (!action) {
    return badRequest("action is required");
  }

  if (!entryId) {
    return badRequest("entryId is required");
  }

  try {
    const snapshot = await fetchAdminQueueSnapshot(shopSlug);
    const target = await getEntryById(entryId);

    if (!target) {
      return NextResponse.json({ error: "entry_not_found" }, { status: 404 });
    }

    if (action === "delete") {
      if (!body.confirmDelete) {
        return badRequest("confirmDelete is required for delete action");
      }

      await deleteEntry(entryId);
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    if (action === "serve" && snapshot.serving && snapshot.serving.id !== entryId) {
      return NextResponse.json({ error: "another_entry_is_currently_serving" }, { status: 409 });
    }

    const nextStatus = STATUS_BY_ACTION[action];
    const updated = await updateEntryStatus(entryId, nextStatus);
    return NextResponse.json({ entry: updated }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "admin_action_failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
