-- CreateTable
CREATE TABLE "prediction_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "player_id" INTEGER NOT NULL,
    "stat" TEXT NOT NULL,
    "line" DOUBLE PRECISION NOT NULL,
    "last_n" INTEGER NOT NULL,
    "opponent" TEXT,
    "venue" "Venue",
    "hit_rate" DOUBLE PRECISION NOT NULL,
    "n" INTEGER NOT NULL,
    "shown_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shown_date" DATE NOT NULL,
    "settled_at" TIMESTAMP(3),
    "actual_value" DOUBLE PRECISION,
    "outcome_over" BOOLEAN,

    CONSTRAINT "prediction_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "prediction_logs_user_id_shown_date_idx" ON "prediction_logs"("user_id", "shown_date");

-- CreateIndex
CREATE UNIQUE INDEX "prediction_logs_user_id_player_id_stat_line_shown_date_key" ON "prediction_logs"("user_id", "player_id", "stat", "line", "shown_date");

-- AddForeignKey
ALTER TABLE "prediction_logs" ADD CONSTRAINT "prediction_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;