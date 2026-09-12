-- CreateTable
CREATE TABLE "body_measurement_logs" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "body_measurement_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "body_measurement_entries" (
    "id" TEXT NOT NULL,
    "muscle" "EmphasizedMuscle" NOT NULL,
    "value_in_cm" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT NOT NULL,
    "body_measurement_log_id" TEXT NOT NULL,

    CONSTRAINT "body_measurement_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "body_measurement_logs_user_id_date_idx" ON "body_measurement_logs"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "body_measurement_logs_user_id_date_key" ON "body_measurement_logs"("user_id", "date");

-- CreateIndex
CREATE INDEX "body_measurement_entries_body_measurement_log_id_idx" ON "body_measurement_entries"("body_measurement_log_id");

-- CreateIndex
CREATE UNIQUE INDEX "body_measurement_entries_body_measurement_log_id_muscle_key" ON "body_measurement_entries"("body_measurement_log_id", "muscle");

-- AddForeignKey
ALTER TABLE "body_measurement_logs" ADD CONSTRAINT "body_measurement_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "body_measurement_entries" ADD CONSTRAINT "body_measurement_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "body_measurement_entries" ADD CONSTRAINT "body_measurement_entries_body_measurement_log_id_fkey" FOREIGN KEY ("body_measurement_log_id") REFERENCES "body_measurement_logs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
