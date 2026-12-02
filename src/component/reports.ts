import { makeFunctionReference } from "convex/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { action } from "./_generated/server";
import { OUTPUT_LIMIT } from "./bootScript";
import { sha256Hex } from "./hashing";

/** What a worker's droplet posts, as the installing app's HTTP route passes it on. */
export const reportArgs = {
  /** The worker's tag, which its boot script names it by. */
  worker: v.string(),
  secret: v.string(),
  exitCode: v.union(v.number(), v.null()),
  timedOut: v.boolean(),
  /** The end of the task's output, base64. */
  outputBase64: v.string(),
};

/**
 * A worker's result, from its droplet. Taken once, with the secret made for that worker, before its deadline; its
 * machine is then removed at once (`records:acceptReport`). The installing app routes its HTTP endpoint here, and
 * answers the droplet only whether it was taken.
 */
export const report = action({
  args: reportArgs,
  handler: async (ctx, args): Promise<{ status: "accepted" } | { status: "refused" }> => {
    const output = decodeOutput(args.outputBase64);
    if (output === null) return { status: "refused" };
    const secretHash = await sha256Hex(args.secret);
    const stored: Id<"_storage"> = await ctx.storage.store(new Blob([output], { type: "text/plain" }));
    const taken: "accepted" | "refused" = await ctx.runMutation(makeFunctionReference<"mutation">("records:acceptReport"), {
      tag: args.worker, secretHash, exitCode: args.exitCode, timedOut: args.timedOut, output: stored, now: Date.now(),
    });
    if (taken === "refused") await ctx.storage.delete(stored);
    return { status: taken };
  },
});

/** The output's text, its last OUTPUT_LIMIT bytes at most; null for what isn't base64. */
export function decodeOutput(base64: string): string | null {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64) || base64.length > Math.ceil((OUTPUT_LIMIT * 4) / 3) + 4) return null;
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes.slice(Math.max(0, bytes.length - OUTPUT_LIMIT)));
}
