import { NextResponse } from "next/server";
import { getSnapshot } from "@/lib/snapshot-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const snapshot = getSnapshot(id);
  if (!snapshot) {
    return NextResponse.json(
      { error: `Calculation snapshot '${id}' not found.` },
      { status: 404 }
    );
  }
  return NextResponse.json({ snapshot }, { status: 200 });
}
