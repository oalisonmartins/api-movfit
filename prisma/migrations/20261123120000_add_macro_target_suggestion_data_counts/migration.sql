-- AlterTable
ALTER TABLE "macro_target_suggestions" ADD COLUMN     "logged_days_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "weigh_in_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "window_in_days" INTEGER NOT NULL DEFAULT 28;
