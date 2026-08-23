/*
  Warnings:

  - Made the column `fats_per_100g` on table `foods` required. This step will fail if there are existing NULL values in that column.
  - Made the column `proteins_per_100g` on table `foods` required. This step will fail if there are existing NULL values in that column.
  - Made the column `carbohydrates_per_100g` on table `foods` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `calories` to the `meals_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `carbohydrates_in_grams` to the `meals_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fats_in_grams` to the `meals_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fibers_in_grams` to the `meals_foods` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proteins_in_grams` to the `meals_foods` table without a default value. This is not possible if the table is not empty.
  - Made the column `carbohydrates_in_grams` on table `recipe_foods` required. This step will fail if there are existing NULL values in that column.
  - Made the column `fats_in_grams` on table `recipe_foods` required. This step will fail if there are existing NULL values in that column.
  - Made the column `proteins_in_grams` on table `recipe_foods` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "diets" ADD COLUMN     "name" TEXT,
ALTER COLUMN "total_added_sugars_in_grams" DROP NOT NULL,
ALTER COLUMN "total_sugars_in_grams" DROP NOT NULL;

-- AlterTable
ALTER TABLE "foods" ALTER COLUMN "fats_per_100g" SET NOT NULL,
ALTER COLUMN "proteins_per_100g" SET NOT NULL,
ALTER COLUMN "carbohydrates_per_100g" SET NOT NULL;

-- AlterTable
ALTER TABLE "meals_foods" ADD COLUMN     "added_sugars_in_grams" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "calories" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "carbohydrates_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fats_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fibers_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "proteins_in_grams" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total_sugars_in_grams" DOUBLE PRECISION DEFAULT 0;

-- AlterTable
ALTER TABLE "recipe_foods" ALTER COLUMN "carbohydrates_in_grams" SET NOT NULL,
ALTER COLUMN "fats_in_grams" SET NOT NULL,
ALTER COLUMN "proteins_in_grams" SET NOT NULL;
