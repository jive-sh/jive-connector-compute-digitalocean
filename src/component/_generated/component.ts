/* eslint-disable */
/**
 * Generated `ComponentApi` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type { FunctionReference } from "convex/server";

/**
 * A utility for referencing a Convex component's exposed API.
 *
 * Useful when expecting a parameter like `components.myComponent`.
 * Usage:
 * ```ts
 * async function myFunction(ctx: QueryCtx, component: ComponentApi) {
 *   return ctx.runQuery(component.someFile.someQuery, { ...args });
 * }
 * ```
 */
export type ComponentApi<Name extends string | undefined = string | undefined> =
  {
    connection: {
      activateAdditionalAccounts: FunctionReference<
        "mutation",
        "internal",
        { organization: string },
        null,
        Name
      >;
      additionalAccountsActive: FunctionReference<
        "query",
        "internal",
        { organization: string },
        boolean,
        Name
      >;
      allow: FunctionReference<
        "mutation",
        "internal",
        {
          connection: string;
          grants: Array<{
            immutableId?: string;
            instance: string;
            permission: string;
            resourceType: string;
          }>;
          holder: string;
          organization: string;
        },
        null,
        Name
      >;
      connect: FunctionReference<
        "action",
        "internal",
        { blob: string; organization: string; reach: Array<string> },
        | {
            account: { id: string; name: string };
            connection: string;
            previousNotEnded?: string;
            status: "connected";
          }
        | { reason: string; status: "refused" },
        Name
      >;
      disconnect: FunctionReference<
        "action",
        "internal",
        {
          connection: string;
          forgetUnreadable?: boolean;
          organization: string;
        },
        | { notEnded?: string; status: "disconnected" }
        | { status: "missing" }
        | { reason: string; status: "refused" },
        Name
      >;
      forOrganization: FunctionReference<
        "query",
        "internal",
        { organization: string },
        Array<{
          account: { id: string; name: string };
          connection: string;
          expiresAt: number | null;
        }>,
        Name
      >;
      issue: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          grant: {
            immutableId?: string;
            instance: string;
            permission: string;
            resourceType: string;
          };
          job: {
            environment: string | null;
            idToken: string | null;
            repository: { id: string; name: string; owner: string };
            step: "context" | "build" | "deploy";
          };
        },
        | {
            expiresAt: number | null;
            status: "issued";
            variables: Record<string, string>;
          }
        | { reason: string; status: "unavailable" }
        | { reason: string; status: "refused" },
        Name
      >;
      ofOrganization: FunctionReference<
        "query",
        "internal",
        { organization: string },
        | { connection: string; status: "connected" }
        | { status: "missing" }
        | { reason: string; status: "refused" },
        Name
      >;
      status: FunctionReference<
        "query",
        "internal",
        { connection: string; organization: string },
        | {
            account: { id: string; name: string };
            expiresAt: number | null;
            status: "connected";
          }
        | { status: "missing" },
        Name
      >;
      types: FunctionReference<
        "query",
        "internal",
        {},
        Array<{ permissions: Array<string>; provider: string; type: string }>,
        Name
      >;
    };
    reports: {
      report: FunctionReference<
        "action",
        "internal",
        {
          exitCode: number | null;
          outputBase64: string;
          secret: string;
          timedOut: boolean;
          worker: string;
        },
        any,
        Name
      >;
    };
    volumes: {
      create: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          spec: { name: string; pool: string; region: string; sizeGib: number };
        },
        | {
            resource: {
              id: string;
              name: string;
              pool: string;
              region: string;
              sizeGib: number;
              state: "creating" | "ready";
            };
            status: "ready";
          }
        | { retryAfterSeconds: number; status: "inProgress" }
        | { reason: string; status: "personNeeded"; url: string }
        | { reason: string; status: "refused" },
        Name
      >;
      get: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          id: string;
        },
        | {
            resource: {
              id: string;
              name: string;
              pool: string;
              region: string;
              sizeGib: number;
              state: "creating" | "ready";
            };
            status: "found";
          }
        | { status: "missing" }
        | { reason: string; status: "refused" },
        Name
      >;
      list: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          parent: { pool: string };
        },
        | {
            resources: Array<{
              id: string;
              name: string;
              pool: string;
              region: string;
              sizeGib: number;
              state: "creating" | "ready";
            }>;
            status: "listed";
          }
        | { reason: string; status: "refused" },
        Name
      >;
      remove: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          id: string;
        },
        | { status: "removed" }
        | { status: "missing" }
        | { reason: string; status: "personNeeded"; url: string }
        | { reason: string; status: "refused" },
        Name
      >;
      update: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          changes: { sizeGib?: number };
          connection: string;
          id: string;
        },
        | {
            resource: {
              id: string;
              name: string;
              pool: string;
              region: string;
              sizeGib: number;
              state: "creating" | "ready";
            };
            status: "ready";
          }
        | { retryAfterSeconds: number; status: "inProgress" }
        | { reason: string; status: "personNeeded"; url: string }
        | { reason: string; status: "refused" }
        | { status: "missing" },
        Name
      >;
    };
    workers: {
      create: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          spec: {
            command: Array<string>;
            cpus: number;
            environment: Record<string, string>;
            image: string;
            memoryGib: number;
            name: string;
            network:
              | { kind: "none" }
              | {
                  addresses: Array<string>;
                  kind: "addresses";
                  ports?: Array<number>;
                }
              | { kind: "internet" };
            pool: string;
            timeoutSeconds: number;
            volumes: Array<{ path: string; volume: string }>;
          };
        },
        | {
            resource: {
              createdAt: number;
              endedAt: number | null;
              exitCode: number | null;
              id: string;
              machines: number;
              name: string;
              output: string | null;
              pool: string;
              state:
                "starting" | "running" | "succeeded" | "failed" | "timedOut";
            };
            status: "ready";
          }
        | { retryAfterSeconds: number; status: "inProgress" }
        | { reason: string; status: "personNeeded"; url: string }
        | { reason: string; status: "refused" },
        Name
      >;
      get: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          id: string;
        },
        | {
            resource: {
              createdAt: number;
              endedAt: number | null;
              exitCode: number | null;
              id: string;
              machines: number;
              name: string;
              output: string | null;
              pool: string;
              state:
                "starting" | "running" | "succeeded" | "failed" | "timedOut";
            };
            status: "found";
          }
        | { status: "missing" }
        | { reason: string; status: "refused" },
        Name
      >;
      list: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          parent: { pool: string };
        },
        | {
            resources: Array<{
              createdAt: number;
              endedAt: number | null;
              exitCode: number | null;
              id: string;
              machines: number;
              name: string;
              output: string | null;
              pool: string;
              state:
                "starting" | "running" | "succeeded" | "failed" | "timedOut";
            }>;
            status: "listed";
          }
        | { reason: string; status: "refused" },
        Name
      >;
      remove: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          connection: string;
          id: string;
        },
        | { status: "removed" }
        | { status: "missing" }
        | { reason: string; status: "personNeeded"; url: string }
        | { reason: string; status: "refused" },
        Name
      >;
      update: FunctionReference<
        "action",
        "internal",
        {
          caller: { holder: string; organization: string };
          changes: {};
          connection: string;
          id: string;
        },
        | {
            resource: {
              createdAt: number;
              endedAt: number | null;
              exitCode: number | null;
              id: string;
              machines: number;
              name: string;
              output: string | null;
              pool: string;
              state:
                "starting" | "running" | "succeeded" | "failed" | "timedOut";
            };
            status: "ready";
          }
        | { retryAfterSeconds: number; status: "inProgress" }
        | { reason: string; status: "personNeeded"; url: string }
        | { reason: string; status: "refused" }
        | { status: "missing" },
        Name
      >;
    };
  };
