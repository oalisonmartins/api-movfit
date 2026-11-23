-- CreateEnum
CREATE TYPE "FoodCategory" AS ENUM ('CEREALS_AND_GRAINS', 'VEGETABLES', 'FRUITS', 'FATS_AND_OILS', 'FISH_AND_SEAFOOD', 'MEATS', 'PROCESSED_MEATS', 'DAIRY', 'EGGS', 'LEGUMES', 'NUTS_AND_SEEDS', 'SWEETS', 'BEVERAGES', 'PREPARED_DISHES', 'CONDIMENTS_AND_OTHERS');

-- CreateEnum
CREATE TYPE "FoodTag" AS ENUM ('ANIMAL_ORIGIN', 'CONTAINS_MEAT', 'CONTAINS_RED_MEAT', 'CONTAINS_FISH_OR_SEAFOOD', 'CONTAINS_MILK', 'CONTAINS_LACTOSE', 'CONTAINS_EGG', 'CONTAINS_GLUTEN', 'CONTAINS_PEANUT', 'CONTAINS_TREE_NUTS', 'CONTAINS_SOY', 'HIGH_SUGAR', 'HIGH_SODIUM', 'RAW_INGREDIENT', 'ULTRA_PROCESSED', 'OFFAL', 'FRIED');

-- CreateEnum
CREATE TYPE "HouseholdUnit" AS ENUM ('UNIT', 'SLICE', 'FILLET', 'TABLESPOON', 'TEASPOON', 'SERVING_SPOON', 'LADLE', 'CUP', 'GLASS', 'SERVING');

-- CreateEnum
CREATE TYPE "FoodPortionSource" AS ENUM ('REFERENCE', 'OPENFOODFACTS');

-- AlterTable
ALTER TABLE "foods" ADD COLUMN     "category" "FoodCategory",
ADD COLUMN     "enrichment_version" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tags" "FoodTag"[] DEFAULT ARRAY[]::"FoodTag"[];

-- CreateTable
CREATE TABLE "food_portions" (
    "id" TEXT NOT NULL,
    "unit" "HouseholdUnit" NOT NULL,
    "grams_per_unit" DOUBLE PRECISION NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "source" "FoodPortionSource" NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "food_id" TEXT NOT NULL,

    CONSTRAINT "food_portions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "food_portions_food_id_unit_key" ON "food_portions"("food_id", "unit");

-- CreateIndex
CREATE INDEX "foods_enrichment_version_idx" ON "foods"("enrichment_version");

-- AddForeignKey
ALTER TABLE "food_portions" ADD CONSTRAINT "food_portions_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "foods"("id") ON DELETE CASCADE ON UPDATE CASCADE;
