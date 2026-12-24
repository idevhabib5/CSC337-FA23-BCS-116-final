import { base } from "@/auth";
import { logged } from "@/log";
export const dynamic = "force-dynamic";
export function GET(req: Request) {
  return logged(req, async () => {
    const up = await fetch(base() + "/resources?limit=1", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
      headers: { "x-correlation-id": req.headers.get("x-correlation-id")! },
    })
      .then((r) => r.ok)
      .catch(() => false);
    return Response.json(
      {
        status: up ? "healthy" : "unhealthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        dependencies: { api: up ? "up" : "down" },
      },
      { status: up ? 200 : 503 },
    );
  });
}
