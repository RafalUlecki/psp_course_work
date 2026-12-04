export const formatShareLine = (line: number): string => {
  if (Number.isInteger(line)) {
    return String(line);
  }

  return line.toFixed(1);
};