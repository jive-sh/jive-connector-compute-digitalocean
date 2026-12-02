/**
 * What the Jive server needs to send a person to DigitalOcean's consent page. The server adds the state, its own
 * callback as the redirect, and the S256 challenge of a verifier it keeps; the component exchanges the code.
 *
 * The client is public: DigitalOcean registered it by dynamic client registration with no secret
 * (`token_endpoint_auth_method: none`), and its one redirect is the server's `/connectors/oauth/callback`, so the id is
 * no credential.
 */
export const digitalOceanOAuth = {
  authorizationEndpoint: "https://cloud.digitalocean.com/v1/oauth/authorize",
  clientId: "9da6ec3dc9385ba5c6491f27048576d4bc1af3a774e4248dc5da809e038f5542",
  /** What the connection needs DigitalOcean to allow, and nothing else: no billing, DNS, Spaces, databases or snapshots. */
  scopes: [
    "account:read",
    "droplet:create", "droplet:read", "droplet:delete",
    "firewall:create", "firewall:read", "firewall:update", "firewall:delete",
    "tag:create", "tag:read", "tag:delete",
    "nfs:create", "nfs:read", "nfs:update", "nfs:delete",
    "regions:read", "sizes:read", "image:read", "actions:read", "vpc:read",
  ],
} as const satisfies { readonly authorizationEndpoint: string; readonly clientId: string; readonly scopes: ReadonlyArray<string> };
