import {
  HIT_STRIP_CELL_HIT,
  HIT_STRIP_CELL_MISS,
  type HitStripCellState,
} from "psp_course_work/shared/hitRate/hitStripCell";

export const LANDING_HERO_HEADLINE = "Hover any line. See the hit rate.";

export const LANDING_HERO_SUBLINE =
  "Hoverate shows how often a player clears the points line — right on the sportsbook page.";

export const LANDING_SCOPE_LINE = "Today: NBA player points props in Chrome";

export interface LandingHowItWorksStep {
  title: string;
  body: string;
}

export const LANDING_HOW_IT_WORKS_STEPS: LandingHowItWorksStep[] = [
  {
    title: "Open player points on your sportsbook",
    body: "Browse an NBA event and find the player points market Hoverate supports today.",
  },
  {
    title: "Hover any prop line",
    body: "Move your pointer over a points line. Hoverate reads the player and sportsbook line.",
  },
  {
    title: "Read the hit rate",
    body: "See the percentage, hit count, and recent games for your line before you place a bet.",
  },
];

export type LandingDemoGameOutcome = HitStripCellState;

export interface LandingDemoHitRateCardModel {
  playerName: string;
  propLabel: string;
  hitRatePercent: number;
  hits: number;
  n: number;
  lastN: number;
  gameOutcomes: LandingDemoGameOutcome[];
}

export const LANDING_DEMO_HIT_RATE_CARD: LandingDemoHitRateCardModel = {
  playerName: "Nikola Jokic",
  propLabel: "PTS · over 24.5",
  hitRatePercent: 70,
  hits: 7,
  n: 10,
  lastN: 10,
  gameOutcomes: [
    HIT_STRIP_CELL_HIT,
    HIT_STRIP_CELL_HIT,
    HIT_STRIP_CELL_HIT,
    HIT_STRIP_CELL_MISS,
    HIT_STRIP_CELL_HIT,
    HIT_STRIP_CELL_HIT,
    HIT_STRIP_CELL_MISS,
    HIT_STRIP_CELL_HIT,
    HIT_STRIP_CELL_HIT,
    HIT_STRIP_CELL_MISS,
  ],
};