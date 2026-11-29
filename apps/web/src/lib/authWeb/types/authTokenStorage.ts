export interface AuthTokenStorage {
  readToken: () => string | null;
  writeToken: (token: string) => void;
  clearToken: () => void;
}