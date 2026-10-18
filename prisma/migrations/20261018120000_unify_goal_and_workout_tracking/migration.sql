-- Migração editada à mão a partir do `prisma migrate diff`: preserva dados existentes
-- (renomeações, conversões de enum e backfills) e adiciona CHECKs que o Prisma não expressa.
--
-- Antes de aplicar, confira se nenhuma destas consultas retorna linhas (senão a migração falha):
--   SELECT lower(email) FROM users GROUP BY lower(email) HAVING count(*) > 1;
--   SELECT source, barcode FROM foods WHERE barcode IS NOT NULL GROUP BY source, barcode HAVING count(*) > 1;
--   SELECT user_id FROM diets WHERE is_active GROUP BY user_id HAVING count(*) > 1;
--   SELECT user_id FROM workout_plans WHERE is_active GROUP BY user_id HAVING count(*) > 1;
--   SELECT user_id FROM workout_sessions WHERE completed_at IS NULL GROUP BY user_id HAVING count(*) > 1;

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS citext;

-- CreateEnum
CREATE TYPE "Goal" AS ENUM ('LOSE_FAT', 'GAIN_MUSCLE', 'RECOMPOSITION', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "BodyMeasurementSite" AS ENUM ('NECK', 'CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'FOREARMS', 'ABDOMEN', 'WAIST', 'HIPS', 'CORE', 'GLUTES', 'QUADRICEPS', 'HAMSTRINGS', 'CALVES', 'LOWER_BACK');

-- DropForeignKey
ALTER TABLE "nutrition_entries" DROP CONSTRAINT "nutrition_entries_food_id_fkey";

-- DropForeignKey
ALTER TABLE "nutrition_entries" DROP CONSTRAINT "nutrition_entries_diet_id_fkey";

-- DropForeignKey
ALTER TABLE "nutrition_entries" DROP CONSTRAINT "nutrition_entries_meal_id_fkey";

-- DropForeignKey
ALTER TABLE "diets" DROP CONSTRAINT "diets_macro_target_id_fkey";

-- DropForeignKey
ALTER TABLE "recipes" DROP CONSTRAINT "recipes_meal_id_fkey";

-- DropIndex
DROP INDEX "macro_targets_user_id_idx";

-- DropIndex
DROP INDEX "nutrition_logs_user_id_date_idx";

-- DropIndex
DROP INDEX "foods_source_barcode_idx";

-- DropIndex
DROP INDEX "recipes_user_id_meal_id_idx";

-- DropIndex
DROP INDEX "weight_logs_user_id_date_idx";

-- DropIndex
DROP INDEX "body_measurement_logs_user_id_date_idx";

-- DropIndex
DROP INDEX "body_measurement_entries_body_measurement_log_id_idx";

-- DropIndex
DROP INDEX "body_measurement_entries_body_measurement_log_id_muscle_key";

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "email" SET DATA TYPE CITEXT;

-- AlterTable: objetivo passa a viver no perfil, preenchido a partir das preferências antigas
ALTER TABLE "profiles" ADD COLUMN "goal" "Goal";

UPDATE "profiles" AS p
SET "goal" = COALESCE(
  (
    SELECT CASE dp."goal"::text
      WHEN 'BULKING' THEN 'GAIN_MUSCLE'
      WHEN 'CUTTING' THEN 'LOSE_FAT'
      WHEN 'WEIGHT_LOSS' THEN 'LOSE_FAT'
      WHEN 'MAINTENANCE' THEN 'MAINTENANCE'
    END
    FROM "diet_preferences" AS dp
    WHERE dp."user_id" = p."user_id"
  ),
  (
    SELECT CASE wp."goal"::text
      WHEN 'HYPERTROPHY' THEN 'GAIN_MUSCLE'
      WHEN 'CUTTING' THEN 'LOSE_FAT'
      WHEN 'FAT_LOSS' THEN 'LOSE_FAT'
    END
    FROM "workout_preferences" AS wp
    WHERE wp."user_id" = p."user_id"
  ),
  'MAINTENANCE'
)::"Goal";

ALTER TABLE "profiles" ALTER COLUMN "goal" SET NOT NULL;

-- AlterTable
ALTER TABLE "nutrition_entries" ALTER COLUMN "diet_id" DROP NOT NULL,
ALTER COLUMN "meal_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "diet_preferences" DROP COLUMN "generation_type",
DROP COLUMN "goal";

-- AlterTable
ALTER TABLE "diets" ALTER COLUMN "goal" SET DATA TYPE "Goal" USING (
  CASE "goal"::text
    WHEN 'BULKING' THEN 'GAIN_MUSCLE'
    WHEN 'CUTTING' THEN 'LOSE_FAT'
    WHEN 'WEIGHT_LOSS' THEN 'LOSE_FAT'
    ELSE 'MAINTENANCE'
  END
)::"Goal";

UPDATE "diets" SET "total_fibers_in_grams" = 0 WHERE "total_fibers_in_grams" IS NULL;
UPDATE "diets" SET "total_sugars_in_grams" = 0 WHERE "total_sugars_in_grams" IS NULL;
UPDATE "diets" SET "total_added_sugars_in_grams" = 0 WHERE "total_added_sugars_in_grams" IS NULL;

ALTER TABLE "diets" ALTER COLUMN "total_fibers_in_grams" SET NOT NULL,
ALTER COLUMN "total_sugars_in_grams" SET NOT NULL,
ALTER COLUMN "total_added_sugars_in_grams" SET NOT NULL;

-- AlterTable
ALTER TABLE "meals_foods" ADD COLUMN "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "meals_foods" ALTER COLUMN "updated_at" DROP DEFAULT;

-- CreateTable: receitas deixam de pertencer a uma única refeição
CREATE TABLE "meal_recipes" (
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "meal_id" TEXT NOT NULL,
    "recipe_id" TEXT NOT NULL,

    CONSTRAINT "meal_recipes_pkey" PRIMARY KEY ("meal_id","recipe_id")
);

INSERT INTO "meal_recipes" ("meal_id", "recipe_id", "updated_at")
SELECT "meal_id", "id", CURRENT_TIMESTAMP FROM "recipes";

-- AlterTable
ALTER TABLE "recipes" DROP COLUMN "meal_id";

-- AlterTable
ALTER TABLE "weight_logs" ADD COLUMN "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "weight_logs" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "workout_preferences" DROP COLUMN "goal";

-- AlterTable
ALTER TABLE "workout_plans" ALTER COLUMN "goal" SET DATA TYPE "Goal" USING (
  CASE "goal"::text
    WHEN 'HYPERTROPHY' THEN 'GAIN_MUSCLE'
    ELSE 'LOSE_FAT'
  END
)::"Goal";

-- AlterTable
ALTER TABLE "workout_days" ALTER COLUMN "estimated_duration_in_seconds" DROP DEFAULT;

-- AlterTable: prescrição em dupla progressão, preservando os valores atuais
ALTER TABLE "workout_exercises" RENAME COLUMN "sets" TO "target_sets";

ALTER TABLE "workout_exercises" ADD COLUMN "min_reps" INTEGER,
ADD COLUMN "max_reps" INTEGER;

UPDATE "workout_exercises" SET "max_reps" = GREATEST("reps", 1), "min_reps" = GREATEST("reps" - 2, 1);

ALTER TABLE "workout_exercises" ALTER COLUMN "min_reps" SET NOT NULL,
ALTER COLUMN "max_reps" SET NOT NULL,
DROP COLUMN "reps",
ADD COLUMN "is_bodyweight" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "primary_muscle" "EmphasizedMuscle",
ADD COLUMN "target_reps_in_reserve" INTEGER,
ADD COLUMN "weight_increment_in_kg" DOUBLE PRECISION NOT NULL DEFAULT 2.5;

UPDATE "workout_exercises" SET "target_sets" = 1 WHERE "target_sets" < 1;

-- AlterTable
ALTER TABLE "workout_sessions" ADD COLUMN "total_rested_time_in_seconds" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "started_at" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable: medidas passam a aceitar pontos que não são músculos (cintura, quadril, pescoço...)
ALTER TABLE "body_measurement_entries" RENAME COLUMN "muscle" TO "site";

ALTER TABLE "body_measurement_entries" ALTER COLUMN "site" SET DATA TYPE "BodyMeasurementSite" USING ("site"::text)::"BodyMeasurementSite";

-- DropEnum
DROP TYPE "DietGoal";

-- DropEnum
DROP TYPE "WorkoutGoal";

-- DropEnum
DROP TYPE "DietGenerationType";

-- CreateTable
CREATE TABLE "workout_sets" (
    "id" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "reps" INTEGER NOT NULL,
    "weight_in_kg" DOUBLE PRECISION NOT NULL,
    "reps_in_reserve" INTEGER,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "workout_session_id" TEXT NOT NULL,
    "workout_exercise_id" TEXT NOT NULL,
    "type_id" TEXT NOT NULL,

    CONSTRAINT "workout_sets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workout_set_types" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_working_set" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT,

    CONSTRAINT "workout_set_types_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "diets_user_id_active_key" ON "diets"("user_id") WHERE ("is_active" = true);

-- CreateIndex
CREATE INDEX "meal_recipes_recipe_id_idx" ON "meal_recipes"("recipe_id");

-- CreateIndex
CREATE UNIQUE INDEX "workout_plans_user_id_active_key" ON "workout_plans"("user_id") WHERE ("is_active" = true);

-- CreateIndex
CREATE UNIQUE INDEX "workout_sessions_user_id_open_key" ON "workout_sessions"("user_id") WHERE (completed_at IS NULL);

-- CreateIndex
CREATE INDEX "workout_sets_workout_exercise_id_idx" ON "workout_sets"("workout_exercise_id");

-- CreateIndex
CREATE INDEX "workout_sets_type_id_idx" ON "workout_sets"("type_id");

-- CreateIndex
CREATE UNIQUE INDEX "workout_sets_workout_session_id_workout_exercise_id_order_key" ON "workout_sets"("workout_session_id", "workout_exercise_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "workout_set_types_system_name_key" ON "workout_set_types"("name") WHERE (user_id IS NULL);

-- CreateIndex
CREATE UNIQUE INDEX "workout_set_types_user_id_name_key" ON "workout_set_types"("user_id", "name");

-- CreateIndex
CREATE UNIQUE INDEX "foods_source_barcode_key" ON "foods"("source", "barcode");

-- CreateIndex
CREATE INDEX "recipes_user_id_idx" ON "recipes"("user_id");

-- CreateIndex
CREATE INDEX "workout_exercises_workout_day_id_order_idx" ON "workout_exercises"("workout_day_id", "order");

-- CreateIndex
CREATE INDEX "workout_sessions_user_id_workout_day_id_completed_at_idx" ON "workout_sessions"("user_id", "workout_day_id", "completed_at");

-- CreateIndex
CREATE UNIQUE INDEX "body_measurement_entries_body_measurement_log_id_site_key" ON "body_measurement_entries"("body_measurement_log_id", "site");

-- AddCheckConstraint: limites da prescrição e da execução, não expressáveis no schema Prisma
ALTER TABLE "workout_exercises"
  ADD CONSTRAINT "workout_exercises_target_sets_check" CHECK ("target_sets" > 0),
  ADD CONSTRAINT "workout_exercises_reps_range_check" CHECK ("min_reps" > 0 AND "max_reps" >= "min_reps"),
  ADD CONSTRAINT "workout_exercises_target_reps_in_reserve_check" CHECK ("target_reps_in_reserve" BETWEEN 0 AND 10),
  ADD CONSTRAINT "workout_exercises_rest_time_in_seconds_check" CHECK ("rest_time_in_seconds" >= 0),
  ADD CONSTRAINT "workout_exercises_weight_increment_in_kg_check" CHECK ("weight_increment_in_kg" > 0);

ALTER TABLE "workout_sets"
  ADD CONSTRAINT "workout_sets_order_check" CHECK ("order" > 0),
  ADD CONSTRAINT "workout_sets_reps_check" CHECK ("reps" >= 0),
  ADD CONSTRAINT "workout_sets_weight_in_kg_check" CHECK ("weight_in_kg" >= 0),
  ADD CONSTRAINT "workout_sets_reps_in_reserve_check" CHECK ("reps_in_reserve" BETWEEN 0 AND 10);

ALTER TABLE "workout_sessions"
  ADD CONSTRAINT "workout_sessions_completed_at_check" CHECK ("completed_at" >= "started_at"),
  ADD CONSTRAINT "workout_sessions_total_rested_time_in_seconds_check" CHECK ("total_rested_time_in_seconds" >= 0);

-- AddForeignKey
ALTER TABLE "nutrition_entries" ADD CONSTRAINT "nutrition_entries_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "foods"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nutrition_entries" ADD CONSTRAINT "nutrition_entries_diet_id_fkey" FOREIGN KEY ("diet_id") REFERENCES "diets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nutrition_entries" ADD CONSTRAINT "nutrition_entries_meal_id_fkey" FOREIGN KEY ("meal_id") REFERENCES "meals"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diets" ADD CONSTRAINT "diets_macro_target_id_fkey" FOREIGN KEY ("macro_target_id") REFERENCES "macro_targets"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_recipes" ADD CONSTRAINT "meal_recipes_meal_id_fkey" FOREIGN KEY ("meal_id") REFERENCES "meals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_recipes" ADD CONSTRAINT "meal_recipes_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_sets" ADD CONSTRAINT "workout_sets_workout_session_id_fkey" FOREIGN KEY ("workout_session_id") REFERENCES "workout_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_sets" ADD CONSTRAINT "workout_sets_workout_exercise_id_fkey" FOREIGN KEY ("workout_exercise_id") REFERENCES "workout_exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_sets" ADD CONSTRAINT "workout_sets_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "workout_set_types"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_set_types" ADD CONSTRAINT "workout_set_types_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
