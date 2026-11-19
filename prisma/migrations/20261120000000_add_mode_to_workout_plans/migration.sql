-- CreateEnum
CREATE TYPE "WorkoutPlanMode" AS ENUM ('BASIC', 'ADVANCED');

-- AlterTable
ALTER TABLE "workout_plans" ADD COLUMN     "mode" "WorkoutPlanMode" NOT NULL DEFAULT 'ADVANCED';
