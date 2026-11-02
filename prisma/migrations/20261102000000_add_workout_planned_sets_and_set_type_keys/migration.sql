-- Migração editada à mão a partir do `prisma migrate diff`: identifica os tipos de série do sistema,
-- garante os cinco tipos e preenche as séries planejadas dos exercícios existentes com séries válidas.

-- CreateEnum
CREATE TYPE "WorkoutSetTypeKey" AS ENUM ('WARM_UP', 'FEEDER', 'NORMAL', 'DROP_SET', 'FAILURE');

-- AlterTable
ALTER TABLE "workout_exercises" ADD COLUMN     "archived_at" TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "workout_set_types" ADD COLUMN     "archived_at" TIMESTAMPTZ,
ADD COLUMN     "key" "WorkoutSetTypeKey";

-- CreateTable
CREATE TABLE "workout_planned_sets" (
    "id" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "workout_exercise_id" TEXT NOT NULL,
    "type_id" TEXT NOT NULL,

    CONSTRAINT "workout_planned_sets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "workout_planned_sets_type_id_idx" ON "workout_planned_sets"("type_id");

-- CreateIndex
CREATE UNIQUE INDEX "workout_planned_sets_workout_exercise_id_order_key" ON "workout_planned_sets"("workout_exercise_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "workout_set_types_key_key" ON "workout_set_types"("key");

-- AddForeignKey
ALTER TABLE "workout_planned_sets" ADD CONSTRAINT "workout_planned_sets_workout_exercise_id_fkey" FOREIGN KEY ("workout_exercise_id") REFERENCES "workout_exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_planned_sets" ADD CONSTRAINT "workout_planned_sets_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "workout_set_types"("id") ON DELETE NO ACTION ON UPDATE CASCADE;


-- Backfill: chave dos tipos do sistema já existentes
UPDATE "workout_set_types" SET "key" = 'WARM_UP' WHERE "user_id" IS NULL AND "name" = 'Aquecimento';
UPDATE "workout_set_types" SET "key" = 'FEEDER' WHERE "user_id" IS NULL AND "name" = 'Preparatória';
UPDATE "workout_set_types" SET "key" = 'NORMAL' WHERE "user_id" IS NULL AND "name" = 'Válida';

-- Backfill: tipos do sistema que ainda não existem
INSERT INTO "workout_set_types" ("id", "name", "is_working_set", "key", "updated_at")
SELECT gen_random_uuid()::text, system_type.name, system_type.is_working_set, system_type.key::"WorkoutSetTypeKey", CURRENT_TIMESTAMP
FROM (VALUES
  ('Aquecimento', false, 'WARM_UP'),
  ('Preparatória', false, 'FEEDER'),
  ('Válida', true, 'NORMAL'),
  ('Drop-set', false, 'DROP_SET'),
  ('Até a falha', false, 'FAILURE')
) AS system_type (name, is_working_set, key)
WHERE NOT EXISTS (
  SELECT 1 FROM "workout_set_types" WHERE "key" = system_type.key::"WorkoutSetTypeKey"
);

-- Backfill: cada exercício existente recebe `target_sets` séries válidas planejadas
INSERT INTO "workout_planned_sets" ("id", "order", "updated_at", "workout_exercise_id", "type_id")
SELECT gen_random_uuid()::text, planned_order.value, CURRENT_TIMESTAMP, workout_exercise.id, normal_type.id
FROM "workout_exercises" AS workout_exercise
CROSS JOIN (SELECT "id" FROM "workout_set_types" WHERE "key" = 'NORMAL') AS normal_type
CROSS JOIN LATERAL generate_series(0, workout_exercise.target_sets - 1) AS planned_order (value);
