export interface EspnScoreboardEvent {
  eventId: string;
}

export interface EspnGameLogProvider {
  fetchScoreboard: (props: { dateYyyymmdd: string }) => Promise<string>;
  fetchSummary: (props: { eventId: string }) => Promise<string>;
}