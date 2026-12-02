import { Option, Schema } from "effect";
import { NFS_REGIONS } from "../regions";

/**
 * What the Jive server brings once DigitalOcean has sent the code to its callback: the code, the PKCE verifier it kept,
 * the redirect the code was issued for, and the person's answers to the connector's inputs (the region workers with no
 * volume run in). The code is exchanged inside the component, so a token first exists there.
 */
export interface ConsentBlob {
  readonly code: string;
  readonly verifier: string;
  readonly redirectUri: string;
  readonly inputs: { readonly region: (typeof NFS_REGIONS)[number] };
}

/** What a connection seals: DigitalOcean's tokens, the client they were issued to, the team they act as, and the region. */
export interface DigitalOceanCredential {
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly expiresAt: number;
  readonly clientId: string;
  /** The DigitalOcean team's id: the connection's account, which each worker records so it is only ever read and removed through it. */
  readonly account: string;
  readonly region: string;
}

/**
 * A credential as it is sealed. One sealed by 0.2.0 has no team id; `teamOf` (system.ts) learns it from DigitalOcean with
 * the credential's own token, and the next refresh seals it in.
 */
export type SealedCredential = Omit<DigitalOceanCredential, "account"> & { readonly account?: string };

const Consent = Schema.Struct({
  code: Schema.NonEmptyString, verifier: Schema.NonEmptyString, redirectUri: Schema.NonEmptyString,
  inputs: Schema.Struct({ region: Schema.Literals(NFS_REGIONS) }),
});
const Stored = Schema.Struct({
  accessToken: Schema.NonEmptyString, refreshToken: Schema.NonEmptyString, expiresAt: Schema.Number, clientId: Schema.NonEmptyString, account: Schema.optionalKey(Schema.NonEmptyString), region: Schema.NonEmptyString,
});

const decodeConsent = Schema.decodeUnknownOption(Schema.fromJsonString(Consent));
const decodeStored = Schema.decodeUnknownOption(Schema.fromJsonString(Stored));

/** The consent a blob holds, or none. It says nothing more: a schema's error would quote the blob. */
export const consentOfBlob = (blob: string): Option.Option<ConsentBlob> => decodeConsent(blob);
export const credentialOfBlob = (blob: string): Option.Option<SealedCredential> => decodeStored(blob);
export const blobOfCredential = (credential: SealedCredential): string => JSON.stringify(credential);
