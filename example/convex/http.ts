import { httpRouter } from "convex/server";
import { components } from "./_generated/api";
import { httpAction } from "./_generated/server";

/**
 * The route WORKER_REPORT_URL names (`<the deployment's .convex.site address>/jive/worker-report`): each worker's
 * droplet posts its result here once, and the component decides whether to take it. The droplet learns only that.
 */
const http = httpRouter();
http.route({
  path: "/jive/worker-report",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body: unknown = await request.json().catch(() => null);
    if (typeof body !== "object" || body === null) return new Response(null, { status: 400 });
    const { worker, secret, exitCode, timedOut, outputBase64 } = body as Record<string, unknown>;
    if (typeof worker !== "string" || typeof secret !== "string" || typeof timedOut !== "boolean" || typeof outputBase64 !== "string"
      || !(exitCode === null || typeof exitCode === "number")) return new Response(null, { status: 400 });
    const taken = await ctx.runAction(components.computeDigitalocean.reports.report, { worker, secret, exitCode, timedOut, outputBase64 });
    return new Response(null, { status: taken.status === "accepted" ? 204 : 403 });
  }),
});
export default http;
