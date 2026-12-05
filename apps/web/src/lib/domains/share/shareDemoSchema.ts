import { z } from "zod";

const gameHitsPattern = /^[01]+$/;

export const shareDemoFormSchema = z
  .object({
    playerName: z.string().trim().min(1, "Player name is required."),
    stat: z.string().trim().min(1, "Stat is required."),
    line: z.coerce.number().positive("Line must be positive."),
    hits: z.coerce.number().int().min(0, "Hits cannot be negative."),
    n: z.coerce
      .number()
      .int()
      .positive("Game count must be at least 1.")
      .max(82, "Game count is too large."),
    gameHitsPattern: z
      .string()
      .trim()
      .regex(gameHitsPattern, "Use only 0 and 1 for the hit strip."),
  })
  .superRefine((values, ctx) => {
    if (values.hits > values.n) {
      ctx.addIssue({
        code: "custom",
        message: "Hits cannot exceed game count.",
        path: ["hits"],
      });
    }

    if (values.gameHitsPattern.length !== values.n) {
      ctx.addIssue({
        code: "custom",
        message: `Hit strip must be exactly ${values.n} digits.`,
        path: ["gameHitsPattern"],
      });
    }
  });

export type ShareDemoFormValues = z.infer<typeof shareDemoFormSchema>;

export const parseGameHitsPattern = (pattern: string): boolean[] =>
  pattern.split("").map((digit) => digit === "1");

export const deriveHitRateFromCounts = (
  hits: number,
  n: number,
): number | null => {
  if (n === 0) {
    return null;
  }

  return hits / n;
};

export const shareDemoFormValuesToModel = (
  values: ShareDemoFormValues,
): {
  playerName: string;
  stat: string;
  line: number;
  hits: number;
  n: number;
  hitRate: number | null;
  gameHits: boolean[];
} => {
  const gameHits = parseGameHitsPattern(values.gameHitsPattern);

  return {
    playerName: values.playerName.trim(),
    stat: values.stat.trim().toUpperCase(),
    line: values.line,
    hits: values.hits,
    n: values.n,
    hitRate: deriveHitRateFromCounts(values.hits, values.n),
    gameHits,
  };
};