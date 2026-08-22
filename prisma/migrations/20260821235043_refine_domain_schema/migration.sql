/*
  Warnings:

  - You are about to drop the column `total_carbs` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_fats` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_fibers` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_proteins` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_sugars` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `carbs_per_100g` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `sugars_per_100g` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `carbs` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `fats` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `fibers` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `proteins` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `sugars` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `amount` on the `meals_foods` table. All the data in the column will be lost.
  - You are about to drop the column `amount` on the `nutrition_entries` table. All the data in the column will be lost.
  - You are about to drop the column `total_carbs` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `total_fats` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `total_fibers` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `total_proteins` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `total_sugars` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `totalcalories` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `current_weight` on the `profiles` table. All the data in the column will be lost.
  - You are about to drop the column `target_weight` on the `profiles` table. All the data in the column will be lost.
  - You are about to drop the column `amount` on the `recipe_foods` table. All the data in the column will be lost.
  - You are about to drop the column `weight` on the `weight_logs` table. All the data in the column will be lost.
  - Added the required column `added_sugars_in_grams` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `carbohydrates_in_grams` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fats_in_grams` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fibers_in_grams` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proteins_in_grams` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_sugars_in_grams` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `amount_in_grams` to the `meals_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `amount_in_grams` to the `nutrition_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `calories` to the `nutrition_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_weight_in_kg` to the `profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `amount_in_grams` to the `recipe_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `calories` to the `recipe_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `recipe_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `weight_in_kg` to the `weight_logs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "diets" DROP COLUMN "total_carbs",
DROP COLUMN "total_fats",
DROP COLUMN "total_fibers",
DROP COLUMN "total_proteins",
DROP COLUMN "total_sugars",
ADD COLUMN     "total_added_sugars_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_carbohydrates_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_fats_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_fibers_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_proteins_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_sugars_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ALTER COLUMN "total_calories" SET DEFAULT 0;

-- AlterTable
ALTER TABLE "foods" DROP COLUMN "carbs_per_100g",
DROP COLUMN "sugars_per_100g",
ADD COLUMN     "added_sugars_per_100g" DOUBLE PRECISION,
ADD COLUMN     "carbohydrates_per_100g" DOUBLE PRECISION,
ADD COLUMN     "total_sugars_per_100g" DOUBLE PRECISION,
ALTER COLUMN "fats_per_100g" DROP NOT NULL,
ALTER COLUMN "fibers_per_100g" DROP DEFAULT,
ALTER COLUMN "proteins_per_100g" DROP NOT NULL;

-- AlterTable
ALTER TABLE "macro_targets" DROP COLUMN "carbs",
DROP COLUMN "fats",
DROP COLUMN "fibers",
DROP COLUMN "proteins",
DROP COLUMN "sugars",
ADD COLUMN     "added_sugars_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "carbohydrates_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fats_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fibers_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "proteins_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_sugars_in_grams" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "meals_foods" DROP COLUMN "amount",
ADD COLUMN     "amount_in_grams" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "nutrition_entries" DROP COLUMN "amount",
ADD COLUMN     "added_sugars_in_grams" DOUBLE PRECISION,
ADD COLUMN     "amount_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "calories" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "carbohydrates_in_grams" DOUBLE PRECISION,
ADD COLUMN     "fats_in_grams" DOUBLE PRECISION,
ADD COLUMN     "fibers_in_grams" DOUBLE PRECISION,
ADD COLUMN     "proteins_in_grams" DOUBLE PRECISION,
ADD COLUMN     "total_sugars_in_grams" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "nutrition_logs" DROP COLUMN "total_carbs",
DROP COLUMN "total_fats",
DROP COLUMN "total_fibers",
DROP COLUMN "total_proteins",
DROP COLUMN "total_sugars",
DROP COLUMN "totalcalories",
ADD COLUMN     "total_added_sugars_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_calories" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_carbohydrates_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_fats_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_fibers_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_proteins_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "total_sugars_in_grams" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "profiles" DROP COLUMN "current_weight",
DROP COLUMN "target_weight",
ADD COLUMN     "current_weight_in_kg" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "target_weight_in_kg" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "recipe_foods" DROP COLUMN "amount",
ADD COLUMN     "added_sugars_in_grams" DOUBLE PRECISION,
ADD COLUMN     "amount_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "calories" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "carbohydrates_in_grams" DOUBLE PRECISION,
ADD COLUMN     "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "fats_in_grams" DOUBLE PRECISION,
ADD COLUMN     "fibers_in_grams" DOUBLE PRECISION,
ADD COLUMN     "proteins_in_grams" DOUBLE PRECISION,
ADD COLUMN     "total_sugars_in_grams" DOUBLE PRECISION,
ADD COLUMN     "updated_at" TIMESTAMPTZ NOT NULL;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "name" SET DATA TYPE TEXT,
ALTER COLUMN "email" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "weight_logs" DROP COLUMN "weight",
ADD COLUMN     "weight_in_kg" DOUBLE PRECISION NOT NULL;
