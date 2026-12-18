import { NextResponse } from "next/server";
import { getCalculatorBySlug } from "@/calculators/registry";
import {
  CreateSnapshotSchema,
  ENGINEERING_DISCLAIMER,
  type CalculationSnapshot,
} from "@/calculators/types";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import {
  generateSnapshotId,
  listSnapshots,
  saveSnapshot,
} from "@/lib/snapshot-store";

export async function GET(request: Request) {
  const clientKey = `get:${getClientKey(request)}`;
  const rl = checkRateLimit(clientKey, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const url = new URL(request.url);
  const slug = url.searchParams.get("slug") ?? undefined;
  const limitParam = url.searchParams.get("limit");
  const limit = limitParam ? Number.parseInt(limitParam, 10) : 20;

  const items = listSnapshots({
    slug,
    limit: Number.isFinite(limit) ? Math.min(100, Math.max(1, limit)) : 20,
  });

  return NextResponse.json(
    { items, count: items.length },
    {
      status: 200,
      headers: {
        "X-RateLimit-Remaining": String(rl.remaining),
      },
    }
  );
}

export async function POST(request: Request) {
  const clientKey = `post:${getClientKey(request)}`;
  const rl = checkRateLimit(clientKey, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before saving another snapshot." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 16_384) {
    return NextResponse.json(
      { error: "Request payload too large." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateSnapshotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  const { slug, unitSystem, inputs, note } = parsed.data;
  const calc = getCalculatorBySlug(slug);
  if (!calc) {
    return NextResponse.json(
      { error: `Unknown calculator slug '${slug}'.` },
      { status: 404 }
    );
  }

  const result = calc.compute(inputs, unitSystem);
  if (result.status === "error") {
    return NextResponse.json(
      {
        error: "Calculation failed input validation.",
        details: result.warnings,
      },
      { status: 400 }
    );
  }

  const id = generateSnapshotId();
  const snapshot: CalculationSnapshot = {
    id,
    slug: calc.slug,
    title: calc.title,
    category: calc.category,
    unitSystem,
    inputs,
    outputs: result.outputs.map((o) => ({
      key: o.key,
      label: o.label,
      formatted: o.formatted,
      unit: o.unit,
      isPrimary: o.isPrimary,
    })),
    classification: result.classification,
    standards: calc.standards,
    assumptions: calc.assumptions,
    note,
    createdAt: new Date().toISOString(),
    disclaimer: ENGINEERING_DISCLAIMER,
  };

  saveSnapshot(snapshot);

  return NextResponse.json(
    {
      snapshot,
      sharePath: `/calc/${calc.slug}?snapshot=${id}`,
    },
    {
      status: 201,
      headers: {
        "X-RateLimit-Remaining": String(rl.remaining),
      },
    }
  );
}
