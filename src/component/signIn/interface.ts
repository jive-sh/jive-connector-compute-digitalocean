import { Context, Data, type Effect } from "effect";

/** Signing in failed. `code` is one of the connector's `refusals`; the words never hold a token or DigitalOcean's reply. */
export class SignInFailed extends Data.TaggedError("SignInFailed")<{
  readonly code: "refused" | "unreachable" | "malformed";
}> {}

/** What DigitalOcean issues: an access token for an hour (a public client's) and a refresh token it takes once. */
export interface DigitalOceanTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
  /** Milliseconds since the epoch. */
  readonly expiresAt: number;
}

/**
 * THE ONE PLACE A DIGITALOCEAN SIGN-IN HAPPENS. Where it runs is an open design (the proposal "Where a connector's
 * sign-in runs"): in Jive's server, in the Jive extension, or in the installing app. Whatever runs it goes through this
 * interface, so moving it moves one implementation and nothing that calls it.
 *
 * It is OAuth 2 with PKCE for a public client: DigitalOcean registers such a client with no account and no secret
 * (https://docs.digitalocean.com/reference/api/oauth/), so the person's whole part is the consent click on DigitalOcean's
 * own page, and no token is ever created, copied or pasted by hand.
 */
export interface IDigitalOceanSignIn {
  /** The page the person approves on: DigitalOcean's consent screen for these scopes. */
  authorizationUrl(input: {
    readonly clientId: string;
    readonly redirectUri: string;
    readonly scopes: ReadonlyArray<string>;
    readonly state: string;
    readonly codeChallenge: string;
  }): string;
  /** Trades the code DigitalOcean sent to the redirect for tokens, proving the sign-in started here with the verifier. */
  exchangeCode(input: { readonly clientId: string; readonly redirectUri: string; readonly code: string; readonly codeVerifier: string }): Effect.Effect<DigitalOceanTokens, SignInFailed>;
  /** Renews the tokens. DigitalOcean takes a refresh token once and ends the access token it came with. */
  refresh(input: { readonly clientId: string; readonly refreshToken: string }): Effect.Effect<DigitalOceanTokens, SignInFailed>;
  /** Ends the access token at DigitalOcean, so a disconnected sign-in is useless. */
  revoke(input: { readonly accessToken: string }): Effect.Effect<void, SignInFailed>;
}
export class DigitalOceanSignIn extends Context.Service<DigitalOceanSignIn, IDigitalOceanSignIn>()("DigitalOceanSignIn") {}

/** What the connection needs DigitalOcean to allow, and nothing else: no billing, DNS, Spaces, databases or snapshots. */
export const SCOPES: ReadonlyArray<string> = [
  "account:read",
  "droplet:create", "droplet:read", "droplet:delete",
  "firewall:create", "firewall:read", "firewall:update", "firewall:delete",
  "tag:create", "tag:read", "tag:delete",
  "nfs:create", "nfs:read", "nfs:update", "nfs:delete",
  "regions:read", "sizes:read", "image:read", "actions:read", "vpc:read",
];
