interface ParseImportCliArgsResult {
  since: Date | null;
}

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const parseSinceValue = (raw: string): Date => {
  if (!DATE_ONLY_PATTERN.test(raw)) {
    throw new Error(
      `Invalid --since value ${JSON.stringify(raw)}. Use YYYY-MM-DD.`,
    );
  }

  const parsed = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(
      `Invalid --since value ${JSON.stringify(raw)}. Use YYYY-MM-DD.`,
    );
  }

  return parsed;
};

export const parseImportCliArgs = (argv: string[]): ParseImportCliArgsResult => {
  let since: Date | null = null;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--since") {
      const value = argv[index + 1];
      if (value === undefined || value.startsWith("--")) {
        throw new Error("Missing value for --since. Example: --since 2025-12-01");
      }
      since = parseSinceValue(value);
      index += 1;
      continue;
    }

    if (arg.startsWith("--since=")) {
      since = parseSinceValue(arg.slice("--since=".length));
      continue;
    }

    if (arg.startsWith("--")) {
      throw new Error(`Unsupported flag: ${arg}. Supported: --since <YYYY-MM-DD>`);
    }

    throw new Error(`Unexpected argument: ${arg}. Supported: --since <YYYY-MM-DD>`);
  }

  return { since };
};