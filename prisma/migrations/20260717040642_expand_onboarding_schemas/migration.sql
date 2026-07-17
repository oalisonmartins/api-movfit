/*
  Warnings:

  - You are about to drop the column `calorie_per_100g_in_kcal` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `carb_per_100g_in_grams` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `fat_per_100g_in_grams` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `protein_per_100g_in_grams` on the `foods` table. All the data in the column will be lost.
  - The primary key for the `meals_foods` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `meals_foods` table. All the data in the column will be lost.
  - You are about to drop the column `fitness_level` on the `profiles` table. All the data in the column will be lost.
  - You are about to drop the column `weight_in_kg` on the `profiles` table. All the data in the column will be lost.
  - Added the required column `calories_per_100g_in_kcal` to the `foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `carbs_per_100g_in_grams` to the `foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fats_per_100g_in_grams` to the `foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proteins_per_100g_in_grams` to the `foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `activity_level` to the `profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_weight_in_kg` to the `profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `experience_level` to the `workout_preferences` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sessions_duration` to the `workout_preferences` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ExperienceLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateEnum
CREATE TYPE "DietType" AS ENUM ('STANDARD', 'VEGETARIAN', 'VEGAN', 'PESCATARIAN', 'KETO', 'LOW_CARB', 'MEDITERRANEAN');

-- CreateEnum
CREATE TYPE "ActivityLevel" AS ENUM ('SEDENTARY', 'LIGHTLY_ACTIVE', 'MODERATELY_ACTIVE', 'VERY_ACTIVE', 'EXTREMELY_ACTIVE');

-- CreateEnum
CREATE TYPE "UnitSystem" AS ENUM ('METRIC', 'IMPERIAL');

-- CreateEnum
CREATE TYPE "SessionsDuration" AS ENUM ('SHORT', 'MEDIUM', 'LONG');

-- DropIndex
DROP INDEX "meals_foods_meal_id_food_id_key";

-- AlterTable
ALTER TABLE "diet_preferences" ADD COLUMN     "allergies" TEXT[],
ADD COLUMN     "diet_type" "DietType" NOT NULL DEFAULT 'STANDARD',
ADD COLUMN     "meals_per_day" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "restrictions" TEXT[];

-- AlterTable
ALTER TABLE "foods" DROP COLUMN "calorie_per_100g_in_kcal",
DROP COLUMN "carb_per_100g_in_grams",
DROP COLUMN "fat_per_100g_in_grams",
DROP COLUMN "protein_per_100g_in_grams",
ADD COLUMN     "calories_per_100g_in_kcal" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "carbs_per_100g_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fats_per_100g_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "proteins_per_100g_in_grams" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "meals_foods" DROP CONSTRAINT "meals_foods_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "meals_foods_pkey" PRIMARY KEY ("meal_id", "food_id");

-- AlterTable
ALTER TABLE "profiles" DROP COLUMN "fitness_level",
DROP COLUMN "weight_in_kg",
ADD COLUMN     "activity_level" "ActivityLevel" NOT NULL,
ADD COLUMN     "current_weight_in_kg" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "unit_system" "UnitSystem" NOT NULL DEFAULT 'METRIC',
ALTER COLUMN "target_weight_in_kg" DROP NOT NULL;

-- AlterTable
ALTER TABLE "workout_preferences" ADD COLUMN     "experience_level" "ExperienceLevel" NOT NULL,
ADD COLUMN     "sessions_duration" "SessionsDuration" NOT NULL;

-- DropEnum
DROP TYPE "FitnessLevel";
