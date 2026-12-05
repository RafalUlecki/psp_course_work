import { parseDefaultLastNBody } from "./parseDefaultLastNBody";
import type {
  ParseClientSettingsBodyProps,
  ParseClientSettingsBodyResult,
} from "./types/parseClientSettingsBody";

export const parseClientSettingsBody = (
  props: ParseClientSettingsBodyProps,
): ParseClientSettingsBodyResult => parseDefaultLastNBody(props);
