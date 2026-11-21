-- AlterTable
ALTER TABLE "workout_preferences" ADD COLUMN     "available_week_days" "WeekDay"[] DEFAULT ARRAY[]::"WeekDay"[];

UPDATE "workout_preferences"
SET "available_week_days" = (
  ARRAY['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']::"WeekDay"[]
)[1:LEAST(GREATEST("available_days_per_week", 0), 7)];
