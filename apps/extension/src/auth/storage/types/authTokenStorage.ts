export interface AuthTokenReader {
  readAuthToken: () => Promise<string | null>;
}

export interface AuthTokenWriter {
  writeAuthToken: (token: string) => Promise<void>;
  clearAuthToken: () => Promise<void>;
}

export type AuthTokenStorage = AuthTokenReader & AuthTokenWriter;