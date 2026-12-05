import type { GameVenue } from "hoverate/shared/gameLogs/venue";
import { resolvePlayerId } from "../../domains/players/playerNameMap";
import { ESPN_GAME_LOG_SOURCE } from "./constants";
import { PROVIDER_SUMMARY_SHAPE_ERROR } from "./errors";
import type { ImportedGameLogRow } from "./types/importedGameLogRow";

export interface MapEspnSummaryResult {
  source: typeof ESPN_GAME_LOG_SOURCE;
  sourceGameId: string;
  rows: ImportedGameLogRow[];
  playersUnresolved: number;
}

interface EspnTeamRef {
  abbreviation?: string;
}

interface EspnCompetitor {
  homeAway?: string;
  team?: EspnTeamRef;
}

interface EspnAthleteEntry {
  didNotPlay?: boolean;
  athlete?: { displayName?: string };
  stats?: string[];
}

interface EspnTeamBoxscore {
  team?: EspnTeamRef;
  statistics?: Array<{
    keys?: string[];
    athletes?: EspnAthleteEntry[];
  }>;
}

interface EspnSummaryPayload {
  header?: {
    id?: string;
    competitions?: Array<{
      date?: string;
      competitors?: EspnCompetitor[];
    }>;
  };
  boxscore?: {
    players?: EspnTeamBoxscore[];
  };
}

const statIndexes = (keys: string[]): { pts: number; reb: number; ast: number } => {
  const pts = keys.indexOf("points");
  const reb = keys.indexOf("rebounds");
  const ast = keys.indexOf("assists");

  if (pts < 0 || reb < 0 || ast < 0) {
    throw new Error(
      PROVIDER_SUMMARY_SHAPE_ERROR({
        eventId: "?",
        detail: "statistics keys missing points/rebounds/assists",
      }),
    );
  }

  return { pts, reb, ast };
};

const parseNonNegativeInt = (raw: string, label: string): number => {
  if (!/^\d+$/.test(raw)) {
    throw new Error(`${label} must be a non-negative integer, got ${JSON.stringify(raw)}`);
  }

  return Number(raw);
};

const opponentForTeam = (props: {
  teamAbbr: string;
  competitors: EspnCompetitor[];
}): string => {
  const { teamAbbr, competitors } = props;

  for (const competitor of competitors) {
    const abbr = competitor.team?.abbreviation ?? "";
    if (abbr !== teamAbbr && abbr.length > 0) {
      return abbr;
    }
  }

  throw new Error(
    PROVIDER_SUMMARY_SHAPE_ERROR({
      eventId: "?",
      detail: `could not resolve opponent for team ${teamAbbr}`,
    }),
  );
};

const venueForTeam = (props: {
  teamAbbr: string;
  competitors: EspnCompetitor[];
}): GameVenue => {
  const { teamAbbr, competitors } = props;

  for (const competitor of competitors) {
    const abbr = competitor.team?.abbreviation ?? "";
    if (abbr === teamAbbr) {
      return competitor.homeAway === "home" ? "home" : "away";
    }
  }

  return "away";
};

export const mapEspnSummaryToRows = (props: {
  jsonText: string;
  eventId: string;
  playersByNormalizedName: Map<string, number>;
}): MapEspnSummaryResult => {
  const { jsonText, eventId, playersByNormalizedName } = props;

  let payload: EspnSummaryPayload;

  try {
    payload = JSON.parse(jsonText) as EspnSummaryPayload;
  } catch (thrown) {
    const detail =
      thrown instanceof Error ? thrown.message : "could not parse JSON";
    throw new Error(
      PROVIDER_SUMMARY_SHAPE_ERROR({ eventId, detail }),
    );
  }

  const competition = payload.header?.competitions?.[0];
  if (competition === undefined) {
    throw new Error(
      PROVIDER_SUMMARY_SHAPE_ERROR({
        eventId,
        detail: "header.competitions[0] missing",
      }),
    );
  }

  const gameDateRaw = competition.date;
  if (typeof gameDateRaw !== "string" || gameDateRaw.length === 0) {
    throw new Error(
      PROVIDER_SUMMARY_SHAPE_ERROR({
        eventId,
        detail: "competition date missing",
      }),
    );
  }

  const gameDate = new Date(gameDateRaw);
  if (Number.isNaN(gameDate.getTime())) {
    throw new Error(
      PROVIDER_SUMMARY_SHAPE_ERROR({
        eventId,
        detail: `invalid competition date ${JSON.stringify(gameDateRaw)}`,
      }),
    );
  }

  const competitors = competition.competitors ?? [];
  const teams = payload.boxscore?.players ?? [];

  if (teams.length === 0) {
    throw new Error(
      PROVIDER_SUMMARY_SHAPE_ERROR({
        eventId,
        detail: "boxscore.players missing",
      }),
    );
  }

  const sourceGameId =
    typeof payload.header?.id === "string" && payload.header.id.length > 0
      ? payload.header.id
      : eventId;

  const rows: ImportedGameLogRow[] = [];
  let playersUnresolved = 0;

  for (const teamBlock of teams) {
    const teamAbbr = teamBlock.team?.abbreviation ?? "";
    if (teamAbbr.length === 0) {
      throw new Error(
        PROVIDER_SUMMARY_SHAPE_ERROR({
          eventId,
          detail: "team abbreviation missing in boxscore.players",
        }),
      );
    }

    const statBlock = teamBlock.statistics?.[0];
    if (statBlock === undefined) {
      continue;
    }

    const keys = statBlock.keys ?? [];
    const indexes = statIndexes(keys);
    const athletes = statBlock.athletes ?? [];

    for (const athleteEntry of athletes) {
      if (athleteEntry.didNotPlay === true) {
        continue;
      }

      const displayName = athleteEntry.athlete?.displayName ?? "";
      if (displayName.length === 0) {
        continue;
      }

      const playerId = resolvePlayerId({
        name: displayName,
        playersByNormalizedName,
      });

      if (playerId === undefined) {
        playersUnresolved += 1;
        continue;
      }

      const stats = athleteEntry.stats ?? [];
      const ptsRaw = stats[indexes.pts];
      const rebRaw = stats[indexes.reb];
      const astRaw = stats[indexes.ast];

      if (
        typeof ptsRaw !== "string" ||
        typeof rebRaw !== "string" ||
        typeof astRaw !== "string"
      ) {
        throw new Error(
          PROVIDER_SUMMARY_SHAPE_ERROR({
            eventId,
            detail: `stats missing for ${displayName}`,
          }),
        );
      }

      const venue = venueForTeam({ teamAbbr, competitors });
      const opponent = opponentForTeam({ teamAbbr, competitors });

      rows.push({
        playerId,
        sourceGameId,
        gameDate,
        opponent,
        venue,
        pts: parseNonNegativeInt(ptsRaw, "points"),
        reb: parseNonNegativeInt(rebRaw, "rebounds"),
        ast: parseNonNegativeInt(astRaw, "assists"),
      });
    }
  }

  return {
    source: ESPN_GAME_LOG_SOURCE,
    sourceGameId,
    rows,
    playersUnresolved,
  };
};