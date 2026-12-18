import { NextResponse } from "next/server";

export const runtime = "nodejs";

/** GET /api/health — liveness + which data mode the deployment is in. */
export function GET() {
  return NextResponse.json({
    ok: true,
    service: "launchdesk",
    mode: process.env.DATABASE_URL ? "postgres" : "demo-seeded",
    time: new Date().toISOString(),
  });
}
