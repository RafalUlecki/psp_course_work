interface DataRefreshRunQueryClient {
  dataRefreshRun: {
    findFirst: (args: {
      where: { status: "ok" };
      orderBy: { finishedAt: "desc" };
      select: { finishedAt: true };
    }) => Promise<{ finishedAt: Date } | null>;
  };
}

export const getLastSuccessfulRefreshFinishedAt = async (
  db: DataRefreshRunQueryClient,
): Promise<string | null> => {
  const row = await db.dataRefreshRun.findFirst({
    where: { status: "ok" },
    orderBy: { finishedAt: "desc" },
    select: { finishedAt: true },
  });

  if (row === null) {
    return null;
  }

  return row.finishedAt.toISOString();
};