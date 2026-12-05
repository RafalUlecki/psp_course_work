export const GAME_VENUE_HOME = "home";
export const GAME_VENUE_AWAY = "away";

export const GAME_VENUES = [GAME_VENUE_HOME, GAME_VENUE_AWAY] as const;

export type GameVenue = (typeof GAME_VENUES)[number];