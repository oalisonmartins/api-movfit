-- AlterTable
ALTER TABLE "meals_foods" ALTER COLUMN "fibers_in_grams" DROP NOT NULL,
ALTER COLUMN "fibers_in_grams" SET DEFAULT 0;
