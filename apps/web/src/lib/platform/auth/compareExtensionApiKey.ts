import { timingSafeEqual } from "node:crypto";

export const compareExtensionApiKey = (props: {
  expected: string;
  provided: string;
}): boolean => {
  const { expected, provided } = props;
  const expectedBuffer = Buffer.from(expected, "utf8");
  const providedBuffer = Buffer.from(provided, "utf8");

  if (expectedBuffer.length !== providedBuffer.length) {
    if (expectedBuffer.length > 0) {
      timingSafeEqual(expectedBuffer, expectedBuffer);
    }
    return false;
  }

  return timingSafeEqual(expectedBuffer, providedBuffer);
};