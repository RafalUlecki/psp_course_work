-- CreateEnum
CREATE TYPE "DataRefreshRunStatus" AS ENUM ('ok', 'failed');

-- CreateTable
CREATE TABLE "data_refresh_runs" (
    "id" SERIAL NOT NULL,
    "started_at" TIMESTAMP(3) NOT NULL,
    "finished_at" TIMESTAMP(3) NOT NULL,
    "status" "DataRefreshRunStatus" NOT NULL,
    "games_inserted" INTEGER NOT NULL,
    "error" TEXT,

    CONSTRAINT "data_refresh_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "data_refresh_runs_status_finished_at_idx" ON "data_refresh_runs"("status", "finished_at");