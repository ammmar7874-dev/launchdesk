import { NextResponse } from "next/server";
import { seedState } from "@/lib/seed";
import type { SubscriberStatus } from "@/lib/types";

export const runtime = "nodejs";

const STATUSES: SubscriberStatus[] = ["active", "trialing", "past_due", "paused", "canceled"];

/** GET /api/subscribers?status=active&q=beatriz — filtered subscriber list. */
export function GET(request: Request) {
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const q = (url.searchParams.get("q") ?? "").toLowerCase();

  let rows = seedState.subscribers;
  if (status && STATUSES.includes(status as SubscriberStatus)) {
    rows = rows.filter((s) => s.status === status);
  }
  if (q) {
    rows = rows.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q),
    );
  }
  return NextResponse.json({
    mode: process.env.DATABASE_URL ? "postgres" : "demo-seeded",
    count: rows.length,
    subscribers: rows,
  });
}
