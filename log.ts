import pino from "pino";
const logger = pino();
export async function logged(req: Request, run: () => Promise<Response>) {
  const log = logger.child({
    correlationId: req.headers.get("x-correlation-id") || crypto.randomUUID(),
    path: new URL(req.url).pathname,
    method: req.method,
  });
  log.info("request started");
  try {
    const result = await run();
    log.info({ status: result.status }, "request completed");
    return result;
  } catch (e) {
    log.error({ code: (e as any).code }, "request failed");
    return Response.json(
      { message: "Service unavailable. Try again." },
      { status: 503 },
    );
  }
}
