export const isSafeInternalReturnPath = (value: string): boolean => {
  if (!value.startsWith("/") || value.startsWith("//")) {
    return false;
  }

  return !value.includes("\\");
};