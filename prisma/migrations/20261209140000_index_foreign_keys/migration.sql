-- CreateIndex
CREATE INDEX "nutrition_entries_diet_id_idx" ON "nutrition_entries"("diet_id");

-- CreateIndex
CREATE INDEX "nutrition_entries_food_id_idx" ON "nutrition_entries"("food_id");

-- CreateIndex
CREATE INDEX "hydration_entries_user_id_idx" ON "hydration_entries"("user_id");

-- CreateIndex
CREATE INDEX "body_measurement_entries_user_id_idx" ON "body_measurement_entries"("user_id");

-- CreateIndex
CREATE INDEX "workout_sessions_workout_day_id_idx" ON "workout_sessions"("workout_day_id");
