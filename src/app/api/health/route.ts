import { NextResponse } from "next/server";
import { CALCULATOR_MODULES } from "@/calculators/registry";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      app: "VibeCalc",
      domain: "vibecalc.myalfian.me",
      version: "1.0.0",
      calculators: CALCULATOR_MODULES.length,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
