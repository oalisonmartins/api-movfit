/*
  Warnings:

  - You are about to drop the column `total_calorie_in_kcal` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_carb_in_grams` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_fat_in_grams` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_protein_in_grams` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `hydration_entries` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `hydration_entries` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `nutrition_entries` table. All the data in the column will be lost.
  - You are about to drop the column `date` on the `nutrition_entries` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `nutrition_entries` table. All the data in the column will be lost.
  - You are about to drop the column `calorie_in_kcal` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `carb_in_grams` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `fat_in_grams` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `protein_in_grams` on the `nutrition_logs` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[macro_target_id]` on the table `diets` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `macro_target_id` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_calories_in_kcal` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_carbs_in_grams` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_fats_in_grams` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_proteins_in_grams` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `consumed_at` to the `hydration_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `consumed_at` to the `nutrition_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `calories_in_kcal` to the `nutrition_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `carbs_in_grams` to the `nutrition_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fats_in_grams` to the `nutrition_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proteins_in_grams` to the `nutrition_logs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "diets" DROP COLUMN "total_calorie_in_kcal",
DROP COLUMN "total_carb_in_grams",
DROP COLUMN "total_fat_in_grams",
DROP COLUMN "total_protein_in_grams",
ADD COLUMN     "macro_target_id" TEXT NOT NULL,
ADD COLUMN     "total_calories_in_kcal" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_carbs_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_fats_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_proteins_in_grams" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "hydration_entries" DROP COLUMN "created_at",
DROP COLUMN "updated_at",
ADD COLUMN     "consumed_at" TIMESTAMPTZ NOT NULL;

-- AlterTable
ALTER TABLE "nutrition_entries" DROP COLUMN "created_at",
DROP COLUMN "date",
DROP COLUMN "updated_at",
ADD COLUMN     "consumed_at" TIMESTAMPTZ NOT NULL;

-- AlterTable
ALTER TABLE "nutrition_logs" DROP COLUMN "calorie_in_kcal",
DROP COLUMN "carb_in_grams",
DROP COLUMN "fat_in_grams",
DROP COLUMN "protein_in_grams",
ADD COLUMN     "calories_in_kcal" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "carbs_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fats_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "proteins_in_grams" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "profiles" ALTER COLUMN "timezone" DROP DEFAULT;

-- CreateTable
CREATE TABLE "macro_targets" (
    "id" TEXT NOT NULL,
    "calories_in_kcal" DOUBLE PRECISION NOT NULL,
    "proteins_in_grams" DOUBLE PRECISION NOT NULL,
    "carbs_in_grams" DOUBLE PRECISION NOT NULL,
    "fats_in_grams" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "macro_targets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "macro_targets_user_id_key" ON "macro_targets"("user_id");

-- CreateIndex
CREATE INDEX "macro_targets_user_id_idx" ON "macro_targets"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "diets_macro_target_id_key" ON "diets"("macro_target_id");

-- AddForeignKey
ALTER TABLE "macro_targets" ADD CONSTRAINT "macro_targets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diets" ADD CONSTRAINT "diets_macro_target_id_fkey" FOREIGN KEY ("macro_target_id") REFERENCES "macro_targets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
