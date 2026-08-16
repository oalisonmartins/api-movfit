/*
  Warnings:

  - The values [CUSTOM] on the enum `FoodSource` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `total_calories_in_kcal` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_carbs_in_grams` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_fats_in_grams` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `total_proteins_in_grams` on the `diets` table. All the data in the column will be lost.
  - You are about to drop the column `calories_per_100g_in_kcal` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `carbs_per_100g_in_grams` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `cover_image_url` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `fats_per_100g_in_grams` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `is_recipe` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `proteins_per_100g_in_grams` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `calories_in_kcal` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `carbs_in_grams` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `fats_in_grams` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `proteins_in_grams` on the `macro_targets` table. All the data in the column will be lost.
  - You are about to drop the column `amount_in_grams` on the `meals_foods` table. All the data in the column will be lost.
  - You are about to drop the column `amount_in_grams` on the `nutrition_entries` table. All the data in the column will be lost.
  - You are about to drop the column `calories_in_kcal` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `carbs_in_grams` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `fats_in_grams` on the `nutrition_logs` table. All the data in the column will be lost.
  - You are about to drop the column `proteins_in_grams` on the `nutrition_logs` table. All the data in the column will be lost.
  - Added the required column `total_calories` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_carbs` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_fats` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_proteins` to the `diets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `calories_per_100g` to the `foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `carbs_per_100g` to the `foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fats_per_100g` to the `foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proteins_per_100g` to the `foods` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `name` on the `foods` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `calories` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `carbs` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fats` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fibers` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proteins` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sugars` to the `macro_targets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `amount` to the `meals_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `amount` to the `nutrition_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_carbs` to the `nutrition_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_fats` to the `nutrition_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_proteins` to the `nutrition_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalcalories` to the `nutrition_logs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "FoodSource_new" AS ENUM ('OPENFOODFACTS', 'TACO', 'USDA');
ALTER TABLE "public"."foods" ALTER COLUMN "source" DROP DEFAULT;
ALTER TABLE "foods" ALTER COLUMN "source" TYPE "FoodSource_new" USING ("source"::text::"FoodSource_new");
ALTER TYPE "FoodSource" RENAME TO "FoodSource_old";
ALTER TYPE "FoodSource_new" RENAME TO "FoodSource";
DROP TYPE "public"."FoodSource_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "foods" DROP CONSTRAINT "foods_user_id_fkey";

-- DropIndex
DROP INDEX "foods_user_id_name_idx";

-- AlterTable
ALTER TABLE "diets" DROP COLUMN "total_calories_in_kcal",
DROP COLUMN "total_carbs_in_grams",
DROP COLUMN "total_fats_in_grams",
DROP COLUMN "total_proteins_in_grams",
ADD COLUMN     "total_calories" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_carbs" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_fats" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_fibers" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "total_proteins" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_sugars" DOUBLE PRECISION DEFAULT 0;

-- AlterTable
ALTER TABLE "foods" DROP COLUMN "calories_per_100g_in_kcal",
DROP COLUMN "carbs_per_100g_in_grams",
DROP COLUMN "cover_image_url",
DROP COLUMN "description",
DROP COLUMN "fats_per_100g_in_grams",
DROP COLUMN "is_recipe",
DROP COLUMN "proteins_per_100g_in_grams",
DROP COLUMN "user_id",
ADD COLUMN     "barcode" TEXT,
ADD COLUMN     "brand" TEXT,
ADD COLUMN     "calories_per_100g" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "carbs_per_100g" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fats_per_100g" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fibers_per_100g" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "image_url" TEXT,
ADD COLUMN     "nutri_score" TEXT,
ADD COLUMN     "proteins_per_100g" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "sugars_per_100g" DOUBLE PRECISION DEFAULT 0,
DROP COLUMN "name",
ADD COLUMN     "name" JSONB NOT NULL,
ALTER COLUMN "source" DROP DEFAULT;

-- AlterTable
ALTER TABLE "macro_targets" DROP COLUMN "calories_in_kcal",
DROP COLUMN "carbs_in_grams",
DROP COLUMN "fats_in_grams",
DROP COLUMN "proteins_in_grams",
ADD COLUMN     "calories" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "carbs" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fats" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fibers" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "proteins" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "sugars" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "meals_foods" DROP COLUMN "amount_in_grams",
ADD COLUMN     "amount" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "nutrition_entries" DROP COLUMN "amount_in_grams",
ADD COLUMN     "amount" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "nutrition_logs" DROP COLUMN "calories_in_kcal",
DROP COLUMN "carbs_in_grams",
DROP COLUMN "fats_in_grams",
DROP COLUMN "proteins_in_grams",
ADD COLUMN     "total_carbs" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_fats" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_fibers" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "total_proteins" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_sugars" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "totalcalories" DOUBLE PRECISION NOT NULL;

-- CreateIndex
CREATE INDEX "foods_source_barcode_idx" ON "foods"("source", "barcode");
