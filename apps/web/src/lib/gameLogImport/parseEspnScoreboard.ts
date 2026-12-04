import { PROVIDER_SCOREBOARD_SHAPE_ERROR } from "./errors";
import type { EspnScoreboardEvent } from "./types/espnProvider";

interface EspnScoreboardStatusType {
  name?: string;
  completed?: boolean;
}

interface EspnScoreboardCompetition {
  status?: { type?: EspnScoreboardStatusType };
}

interface EspnScoreboardEventNode {
  id?: string;
  competitions?: EspnScoreboardCompetition[];
}

interface EspnScoreboardPayload {
  events?: EspnScoreboardEventNode[];
}

const isFinalCompetition = (
  competition: EspnScoreboardCompetition,
): boolean => {
  const statusName = competition.status?.type?.name ?? "";
  const completed = competition.status?.type?.completed === true;
  return statusName === "STATUS_FINAL" || completed;
};

export const parseEspnFinalEventIds = (jsonText: string): EspnScoreboardEvent[] => {
  let parsed: EspnScoreboardPayload;

  try {
    parsed = JSON.parse(jsonText) as EspnScoreboardPayload;
  } catch (thrown) {
    const detail =
      thrown instanceof Error ? thrown.message : "could not parse JSON";
    throw new Error(PROVIDER_SCOREBOARD_SHAPE_ERROR(detail));
  }

  if (!Array.isArray(parsed.events)) {
    throw new Error(PROVIDER_SCOREBOARD_SHAPE_ERROR("events array missing"));
  }

  const result: EspnScoreboardEvent[] = [];

  for (const event of parsed.events) {
    if (typeof event.id !== "string" || event.id.length === 0) {
      continue;
    }

    const competitions = event.competitions ?? [];
    const isFinal = competitions.some((competition) =>
      isFinalCompetition(competition),
    );

    if (isFinal) {
      result.push({ eventId: event.id });
    }
  }

  return result;
};