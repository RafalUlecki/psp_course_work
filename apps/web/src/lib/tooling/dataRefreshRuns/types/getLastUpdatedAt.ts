export interface LastUpdatedAtReader {
  getLastSuccessfulRefreshFinishedAt: () => Promise<string | null>;
}