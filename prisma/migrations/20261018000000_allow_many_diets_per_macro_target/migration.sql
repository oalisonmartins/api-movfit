-- DropIndex
DROP INDEX "diets_macro_target_id_key";

-- CreateIndex
CREATE INDEX "diets_macro_target_id_idx" ON "diets"("macro_target_id");
