import { beforeEach, describe, expect, it } from "vitest";
import { GET as getHealth } from "@/app/api/health/route";
import {
  GET as listCalculations,
  POST as createCalculation,
} from "@/app/api/calculations/route";
import { GET as getCalculationById } from "@/app/api/calculations/[id]/route";
import { resetRateLimiter } from "@/lib/rate-limit";
import { clearSnapshots } from "@/lib/snapshot-store";

describe("VibeCalc API routes", () => {
  beforeEach(() => {
    resetRateLimiter();
    clearSnapshots();
  });

  it("GET /api/health returns healthy status and 44 calculators", async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      status: string;
      app: string;
      calculators: number;
    };
    expect(data.status).toBe("ok");
    expect(data.app).toBe("VibeCalc");
    expect(data.calculators).toBe(44);
  });

  it("POST /api/calculations saves snapshot and GET /api/calculations/[id] retrieves it", async () => {
    const req = new Request("http://localhost:3000/api/calculations", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": "10.0.0.1" },
      body: JSON.stringify({
        slug: "voltage-drop-1p",
        unitSystem: "SI",
        inputs: { voltage: 230, current: 20, length: 35, area: 4 },
      }),
    });

    const postRes = await createCalculation(req);
    expect(postRes.status).toBe(201);
    const postData = (await postRes.json()) as {
      snapshot: { id: string; disclaimer: string; slug: string };
      sharePath: string;
    };
    expect(postData.snapshot.id).toBeTruthy();
    expect(postData.snapshot.disclaimer).toContain("Engineering Pre-Sizing Disclaimer");
    expect(postData.sharePath).toContain(postData.snapshot.id);

    const getRes = await getCalculationById(
      new Request(`http://localhost:3000/api/calculations/${postData.snapshot.id}`),
      { params: Promise.resolve({ id: postData.snapshot.id }) }
    );
    expect(getRes.status).toBe(200);
    const getData = (await getRes.json()) as {
      snapshot: { slug: string };
    };
    expect(getData.snapshot.slug).toBe("voltage-drop-1p");

    const listRes = await listCalculations(
      new Request("http://localhost:3000/api/calculations?limit=10")
    );
    expect(listRes.status).toBe(200);
    const listData = (await listRes.json()) as { count: number };
    expect(listData.count).toBe(1);
  });

  it("returns 400 on invalid payload and 404 on unknown slug or snapshot ID", async () => {
    const badJson = new Request("http://localhost:3000/api/calculations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not-json",
    });
    expect((await createCalculation(badJson)).status).toBe(400);

    const unknownSlug = new Request("http://localhost:3000/api/calculations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: "nonexistent-calc",
        unitSystem: "SI",
        inputs: { x: 1 },
      }),
    });
    expect((await createCalculation(unknownSlug)).status).toBe(404);

    const invalidMath = new Request("http://localhost:3000/api/calculations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: "ohms-law",
        unitSystem: "SI",
        inputs: { voltage: 24, resistance: 0 },
      }),
    });
    expect((await createCalculation(invalidMath)).status).toBe(400);

    const missingSnap = await getCalculationById(
      new Request("http://localhost:3000/api/calculations/missing123"),
      { params: Promise.resolve({ id: "missing123" }) }
    );
    expect(missingSnap.status).toBe(404);
  });

  it("enforces rate limiting with 429 and Retry-After", async () => {
    for (let i = 0; i < 30; i++) {
      const req = new Request("http://localhost:3000/api/calculations", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-real-ip": "10.0.0.99" },
        body: JSON.stringify({
          slug: "ohms-law",
          unitSystem: "SI",
          inputs: { voltage: 12, resistance: 6 },
        }),
      });
      const r = await createCalculation(req);
      expect(r.status).toBe(201);
    }

    const blockedReq = new Request("http://localhost:3000/api/calculations", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": "10.0.0.99" },
      body: JSON.stringify({
        slug: "ohms-law",
        unitSystem: "SI",
        inputs: { voltage: 12, resistance: 6 },
      }),
    });
    const blockedRes = await createCalculation(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get("Retry-After")).toBeTruthy();
  });
});
