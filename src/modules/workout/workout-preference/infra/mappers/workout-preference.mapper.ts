import { WorkoutPreference as PrismaWorkoutPreference } from "generated/prisma/client"
import { WorkoutPreference } from "../../domain/entities/workout-preference.entity"

export class WorkoutPreferenceMapper {
  static toValidAvailableDaysPerWeek(value: number): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 {
    if (!Number.isInteger(value) || value < 0 || value > 7) {
      throw new Error(`Invalid availableDaysPerWeek: ${value}`)
    }
    return value as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7
  }

  static toDomain(rawWorkoutPreference: PrismaWorkoutPreference): WorkoutPreference {
    return {
      ...rawWorkoutPreference,
      availableDaysPerWeek: WorkoutPreferenceMapper.toValidAvailableDaysPerWeek(
        rawWorkoutPreference.availableDaysPerWeek,
      ),
    }
  }
}
