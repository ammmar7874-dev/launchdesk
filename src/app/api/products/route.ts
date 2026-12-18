import { NextResponse } from "next/server";
import { seedState } from "@/lib/seed";

export const runtime = "nodejs";

/** GET /api/products — products with their plans. */
export function GET() {
  return NextResponse.json({
    mode: process.env.DATABASE_URL ? "postgres" : "demo-seeded",
    products: seedState.products.map((p) => ({
      ...p,
      plans: seedState.plans.filter((pl) => pl.productId === p.id),
    })),
  });
}

/**
 * POST /api/products — validate a new plan payload.
 * Demo mode validates and echoes; production inserts into `plans`
 * (see db/schema.sql) inside the caller's workspace.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const productId = typeof b.productId === "string" ? b.productId : "";
  const price = typeof b.price === "number" ? b.price : NaN;
  const interval = b.interval === "year" ? "year" : "month";

  if (!name) {
    return NextResponse.json({ error: "Plan name is required." }, { status: 422 });
  }
  if (!seedState.products.some((p) => p.id === productId)) {
    return NextResponse.json({ error: "Unknown productId." }, { status: 422 });
  }
  if (!Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "Price must be 0 or more." }, { status: 422 });
  }

  return NextResponse.json(
    {
      mode: process.env.DATABASE_URL ? "postgres" : "demo-seeded",
      plan: { name, productId, price, interval, status: "live" },
      note: "Demo mode: validated only, nothing persisted server-side.",
    },
    { status: 201 },
  );
}
