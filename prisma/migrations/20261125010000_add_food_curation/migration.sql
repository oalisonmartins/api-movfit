-- AlterEnum
ALTER TYPE "FoodSource" ADD VALUE 'GENERIC';

-- CreateEnum
CREATE TYPE "FoodHiddenReason" AS ENUM ('RAW_INGREDIENT', 'UNCOMMON', 'NO_NUTRITION_DATA', 'MERGED_VARIETY');

-- AlterTable
ALTER TABLE "foods" ADD COLUMN     "hidden_reason" "FoodHiddenReason",
ADD COLUMN     "is_hidden" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "foods_is_hidden_idx" ON "foods"("is_hidden");
