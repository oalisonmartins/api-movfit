-- CreateTable
CREATE TABLE "rejected_exercises" (
    "id" TEXT NOT NULL,
    "exercise_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "rejected_exercises_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "rejected_exercises_user_id_exercise_id_key" ON "rejected_exercises"("user_id", "exercise_id");

-- AddForeignKey
ALTER TABLE "rejected_exercises" ADD CONSTRAINT "rejected_exercises_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
