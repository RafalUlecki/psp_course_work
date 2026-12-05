import {
  AUTH_TOKEN_KIND_ACCESS,
  AUTH_TOKEN_KIND_REFRESH,
} from "./constants";
import type { AuthTokenRecord } from "./types/authTokenStore";
import type { AuthTokenKind } from "./types/authTokenKind";

interface PrismaAuthTokenRow {
  id: string;
  userId: string;
  clientId: string;
  tokenHash: string;
  kind: string | null;
  familyId: string | null;
  createdAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
}

const toAuthTokenKind = (kind: string | null): AuthTokenKind | null => {
  if (kind === AUTH_TOKEN_KIND_ACCESS || kind === AUTH_TOKEN_KIND_REFRESH) {
    return kind;
  }

  return null;
};

export const mapAuthTokenRecord = (
  row: PrismaAuthTokenRow,
): AuthTokenRecord => ({
  id: row.id,
  userId: row.userId,
  clientId: row.clientId,
  tokenHash: row.tokenHash,
  kind: toAuthTokenKind(row.kind),
  familyId: row.familyId,
  createdAt: row.createdAt,
  expiresAt: row.expiresAt,
  revokedAt: row.revokedAt,
});