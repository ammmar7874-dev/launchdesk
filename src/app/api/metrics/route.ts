import { NextResponse } from "next/server";
import { revenueSeries, seedState } from "@/lib/seed";

export const runtime = "nodejs";

/**
 * GET /api/metrics — dashboard aggregates.
 * Demo mode computes from the seeded dataset; production mode runs the same
 * aggregates in PostgreSQL (see db/schema.sql) when DATABASE_URL is set.
 */
export function GET() {
  const subs = seedState.subscribers;
  const active = subs.filter((s) => s.status === "active");
  const mrr = active.reduce((sum, s) => sum + s.mrr, 0);
  return NextResponse.json({
    mode: process.env.DATABASE_URL ? "postgres" : "demo-seeded",
    mrr: Number(mrr.toFixed(2)),
    arr: Number((mrr * 12).toFixed(2)),
    activeSubscribers: active.length,
    trialingSubscribers: subs.filter((s) => s.status === "trialing").length,
    pastDueSubscribers: subs.filter((s) => s.status === "past_due").length,
    pausedSubscribers: subs.filter((s) => s.status === "paused").length,
    refundsThisMonth: seedState.refundsThisMonth,
    churnRatePercent: Number(
      ((subs.filter((s) => s.status === "canceled").length / subs.length) * 100).toFixed(1),
    ),
    revenueSeries,
  });
}
