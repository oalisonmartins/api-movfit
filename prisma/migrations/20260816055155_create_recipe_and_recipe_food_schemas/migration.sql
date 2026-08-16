/*
  Warnings:

  - You are about to drop the column `image_url` on the `foods` table. All the data in the column will be lost.
  - You are about to drop the column `current_weight_in_kg` on the `profiles` table. All the data in the column will be lost.
  - You are about to drop the column `target_weight_in_kg` on the `profiles` table. All the data in the column will be lost.
  - You are about to drop the column `weight_in_kg` on the `weight_logs` table. All the data in the column will be lost.
  - Added the required column `current_weight` to the `profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `language` to the `profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `locale` to the `profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `weight` to the `weight_logs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "foods" DROP COLUMN "image_url",
ADD COLUMN     "cover_image_url" TEXT;

-- AlterTable
ALTER TABLE "profiles" DROP COLUMN "current_weight_in_kg",
DROP COLUMN "target_weight_in_kg",
ADD COLUMN     "current_weight" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "language" TEXT NOT NULL,
ADD COLUMN     "locale" TEXT NOT NULL,
ADD COLUMN     "target_weight" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "weight_logs" DROP COLUMN "weight_in_kg",
ADD COLUMN     "weight" DOUBLE PRECISION NOT NULL;

-- CreateTable
CREATE TABLE "recipe_foods" (
    "amount" DOUBLE PRECISION NOT NULL,
    "recipe_id" TEXT NOT NULL,
    "food_id" TEXT NOT NULL,

    CONSTRAINT "recipe_foods_pkey" PRIMARY KEY ("recipe_id","food_id")
);

-- CreateTable
CREATE TABLE "recipes" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "cover_image_url" TEXT,
    "category" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT NOT NULL,
    "meal_id" TEXT NOT NULL,

    CONSTRAINT "recipes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "recipes_user_id_meal_id_idx" ON "recipes"("user_id", "meal_id");

-- AddForeignKey
ALTER TABLE "recipe_foods" ADD CONSTRAINT "recipe_foods_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe_foods" ADD CONSTRAINT "recipe_foods_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "foods"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_meal_id_fkey" FOREIGN KEY ("meal_id") REFERENCES "meals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
