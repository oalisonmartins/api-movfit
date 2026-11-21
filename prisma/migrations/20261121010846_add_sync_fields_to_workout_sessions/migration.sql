-- AlterTable
ALTER TABLE "workout_sessions" ADD COLUMN     "client_id" TEXT;

-- AlterTable
ALTER TABLE "workout_sets" ADD COLUMN     "completed_at" TIMESTAMPTZ,
ADD COLUMN     "is_planned" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "reps" DROP NOT NULL,
ALTER COLUMN "weight_in_kg" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "workout_sessions_user_id_client_id_key" ON "workout_sessions"("user_id", "client_id");
