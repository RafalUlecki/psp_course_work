export const PROVIDER_HTTP_ERROR = (props: {
  url: string;
  status: number;
}): string =>
  `ESPN provider HTTP ${props.status} for ${props.url}`;

export const PROVIDER_JSON_ERROR = (props: { url: string; detail: string }): string =>
  `ESPN provider invalid JSON for ${props.url}: ${props.detail}`;

export const PROVIDER_SUMMARY_SHAPE_ERROR = (props: {
  eventId: string;
  detail: string;
}): string =>
  `ESPN summary ${props.eventId} missing expected box score data: ${props.detail}`;

export const PROVIDER_SCOREBOARD_SHAPE_ERROR = (detail: string): string =>
  `ESPN scoreboard missing expected events data: ${detail}`;