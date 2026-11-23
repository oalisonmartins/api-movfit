-- CreateEnum
CREATE TYPE "TrainingStyle" AS ENUM ('STRENGTH', 'CARDIO', 'MIXED');

-- CreateEnum
CREATE TYPE "SweatLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "WeightChangePace" AS ENUM ('SLOW', 'MODERATE', 'FAST');

-- CreateEnum
CREATE TYPE "ReproductiveStatus" AS ENUM ('NONE', 'PREGNANT', 'LACTATING');

-- CreateEnum
CREATE TYPE "MacroTargetSuggestionStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "MacroTargetCalibrationMethod" AS ENUM ('INTAKE_BALANCE', 'WEIGHT_TREND');

-- CreateEnum
CREATE TYPE "StepCountSource" AS ENUM ('APPLE_HEALTH', 'HEALTH_CONNECT');

-- AlterTable
ALTER TABLE "macro_targets" ADD COLUMN     "rest_day_calorie_delta" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "training_day_calorie_delta" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "approximate_latitude" DOUBLE PRECISION,
ADD COLUMN     "approximate_longitude" DOUBLE PRECISION,
ADD COLUMN     "body_fat_percentage" DOUBLE PRECISION,
ADD COLUMN     "location_updated_at" TIMESTAMPTZ,
ADD COLUMN     "sweat_level" "SweatLevel",
ADD COLUMN     "target_date" DATE,
ADD COLUMN     "weight_change_pace" "WeightChangePace";

-- AlterTable
ALTER TABLE "workout_preferences" ADD COLUMN     "training_style" "TrainingStyle",
ADD COLUMN     "weekly_cardio_minutes" INTEGER;

-- AlterTable
ALTER TABLE "hydration_logs" ADD COLUMN     "base_goal_in_ml" INTEGER,
ADD COLUMN     "climate_adjustment_in_ml" INTEGER,
ADD COLUMN     "climate_notified_at" TIMESTAMPTZ,
ADD COLUMN     "max_apparent_temperature_in_celsius" DOUBLE PRECISION,
ADD COLUMN     "reproductive_adjustment_in_ml" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "training_adjustment_in_ml" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "macro_target_settings" (
    "id" TEXT NOT NULL,
    "allows_evolution_suggestions" BOOLEAN NOT NULL DEFAULT false,
    "uses_training_day_targets" BOOLEAN NOT NULL DEFAULT false,
    "calibration_adjustment_in_kcal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "calibrated_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "macro_target_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "macro_target_suggestions" (
    "id" TEXT NOT NULL,
    "status" "MacroTargetSuggestionStatus" NOT NULL DEFAULT 'PENDING',
    "method" "MacroTargetCalibrationMethod" NOT NULL,
    "current_adjustment_in_kcal" DOUBLE PRECISION NOT NULL,
    "suggested_adjustment_in_kcal" DOUBLE PRECISION NOT NULL,
    "current_calories" DOUBLE PRECISION NOT NULL,
    "suggested_calories" DOUBLE PRECISION NOT NULL,
    "observed_weekly_weight_change_in_kg" DOUBLE PRECISION NOT NULL,
    "expected_weekly_weight_change_in_kg" DOUBLE PRECISION NOT NULL,
    "average_daily_intake_in_kcal" DOUBLE PRECISION,
    "responded_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "macro_target_suggestions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_profiles" (
    "id" TEXT NOT NULL,
    "reproductive_status" "ReproductiveStatus" NOT NULL DEFAULT 'NONE',
    "pregnancy_due_date" DATE,
    "has_diabetes" BOOLEAN NOT NULL DEFAULT false,
    "has_kidney_disease" BOOLEAN NOT NULL DEFAULT false,
    "fluid_restriction_in_ml" INTEGER,
    "consented_at" TIMESTAMPTZ NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "health_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_step_counts" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "steps" INTEGER NOT NULL,
    "source" "StepCountSource" NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "daily_step_counts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weather_grid_cells" (
    "grid_key" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "elevation_in_meters" DOUBLE PRECISION,
    "last_modified" TEXT,
    "expires_at" TIMESTAMPTZ,
    "fetched_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "weather_grid_cells_pkey" PRIMARY KEY ("grid_key")
);

-- CreateTable
CREATE TABLE "weather_daily_summaries" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "timezone" TEXT NOT NULL,
    "max_temperature_in_celsius" DOUBLE PRECISION NOT NULL,
    "max_apparent_temperature_in_celsius" DOUBLE PRECISION NOT NULL,
    "relative_humidity_at_max" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "grid_key" TEXT NOT NULL,

    CONSTRAINT "weather_daily_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "macro_target_settings_user_id_key" ON "macro_target_settings"("user_id");

-- CreateIndex
CREATE INDEX "macro_target_suggestions_user_id_created_at_idx" ON "macro_target_suggestions"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "macro_target_suggestions_user_id_pending_key" ON "macro_target_suggestions"("user_id") WHERE ("status" = 'PENDING');

-- CreateIndex
CREATE UNIQUE INDEX "health_profiles_user_id_key" ON "health_profiles"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "daily_step_counts_user_id_date_key" ON "daily_step_counts"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "weather_daily_summaries_grid_key_timezone_date_key" ON "weather_daily_summaries"("grid_key", "timezone", "date");

-- CreateIndex
CREATE INDEX "profiles_location_updated_at_idx" ON "profiles"("location_updated_at");

-- AddForeignKey
ALTER TABLE "macro_target_settings" ADD CONSTRAINT "macro_target_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "macro_target_suggestions" ADD CONSTRAINT "macro_target_suggestions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_profiles" ADD CONSTRAINT "health_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_step_counts" ADD CONSTRAINT "daily_step_counts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weather_daily_summaries" ADD CONSTRAINT "weather_daily_summaries_grid_key_fkey" FOREIGN KEY ("grid_key") REFERENCES "weather_grid_cells"("grid_key") ON DELETE CASCADE ON UPDATE CASCADE;

