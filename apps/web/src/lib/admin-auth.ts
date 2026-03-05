import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/server-env";

export function validateAdminPin(request: Request): NextResponse | null {
  const providedPin = request.headers.get("x-admin-pin")?.trim();
  if (!providedPin || providedPin !== serverEnv.adminDashboardPin) {
    return NextResponse.json({ error: "unauthorized_admin_pin" }, { status: 401 });
  }

  return null;
}
