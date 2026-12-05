export const fetchDataOk = <T>(data: T): { ok: true; data: T } => ({
  ok: true,
  data,
});

export const fetchDataErr = (
  status: number,
): { ok: false; status: number } => ({
  ok: false,
  status,
});