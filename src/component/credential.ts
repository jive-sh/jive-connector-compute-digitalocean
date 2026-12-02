import { Option, Schema } from "effect";

/**
 * What connect code brings: the code DigitalOcean sent to the redirect, with the PKCE verifier and the public client it
 * was for, and the region workers with no volume run in. The code is exchanged inside the component, so a token first
 * exists there.
 */
export interface ConsentBlob {
  readonly clientId: string;
  readonly redirectUri: string;
  readonly code: string;
  readonly codeVerifier: string;
  readonly region: string;
}

/** What a connection seals: DigitalOcean's tokens, the client they were issued to, and the region. */
export interface DigitalOceanCredential {
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly expiresAt: number;
  readonly clientId: string;
  readonly region: string;
}

const Consent = Schema.Struct({
  clientId: Schema.NonEmptyString, redirectUri: Schema.NonEmptyString, code: Schema.NonEmptyString, codeVerifier: Schema.NonEmptyString, region: Schema.NonEmptyString,
});
const Stored = Schema.Struct({
  accessToken: Schema.NonEmptyString, refreshToken: Schema.NonEmptyString, expiresAt: Schema.Number, clientId: Schema.NonEmptyString, region: Schema.NonEmptyString,
});

const decodeConsent = Schema.decodeUnknownOption(Schema.fromJsonString(Consent));
const decodeStored = Schema.decodeUnknownOption(Schema.fromJsonString(Stored));

/** The consent a blob holds, or none. It says nothing more: a schema's error would quote the blob. */
export const consentOfBlob = (blob: string): Option.Option<ConsentBlob> => decodeConsent(blob);
export const credentialOfBlob = (blob: string): Option.Option<DigitalOceanCredential> => decodeStored(blob);
export const blobOfCredential = (credential: DigitalOceanCredential): string => JSON.stringify(credential);
