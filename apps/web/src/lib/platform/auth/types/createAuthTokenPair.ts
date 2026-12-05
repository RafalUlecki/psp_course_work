export interface CreateAuthTokenPairProps {
  userId: string;
  clientId: string;
  now?: Date;
  accessTtlMinutes?: number;
  refreshTtlDays?: number;
  familyId?: string;
}

export interface AuthTokenPair {
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: Date;
  refreshExpiresAt: Date;
  familyId: string;
}