-- CreateIndex
CREATE INDEX "nutrition_entries_user_id_consumed_at_idx" ON "nutrition_entries"("user_id", "consumed_at");
