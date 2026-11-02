import type { WorkoutSetType } from "src/modules/workout/workout-set-type/domain/entities/workout-set-type.entity"
import type {
  CreateWorkoutExerciseInput,
  CreateWorkoutPlannedSetInput,
} from "../../domain/repositories/types/create-workout-plan.type"
import { InvalidWorkoutSetTypeError } from "../errors/invalid-workout-set-type.error"
import { MissingWorkingSetError } from "../errors/missing-working-set.error"
import type { WorkoutExerciseInput } from "../types/workout-day-input.type"

interface BuildWorkoutExerciseRepositoryInputParams {
  exercise: WorkoutExerciseInput
  workoutSetTypes: WorkoutSetType[]
  defaultWorkoutSetTypeId: string
}

const buildPlannedSets = ({
  exercise,
  workoutSetTypes,
  defaultWorkoutSetTypeId,
}: BuildWorkoutExerciseRepositoryInputParams): CreateWorkoutPlannedSetInput[] => {
  if (!exercise.sets) {
    return Array.from({ length: exercise.targetSets ?? 0 }, (_, order) => ({ order, typeId: defaultWorkoutSetTypeId }))
  }

  return exercise.sets.map((plannedSet, order) => {
    const isAvailable = workoutSetTypes.some(workoutSetType => workoutSetType.id === plannedSet.typeId)

    if (!isAvailable) {
      throw new InvalidWorkoutSetTypeError()
    }

    return { order, typeId: plannedSet.typeId }
  })
}

export const buildWorkoutExerciseRepositoryInput = (
  params: BuildWorkoutExerciseRepositoryInputParams,
): CreateWorkoutExerciseInput => {
  const { exercise, workoutSetTypes, defaultWorkoutSetTypeId } = params
  const plannedSets = buildPlannedSets(params)
  const workingSetTypeIds = new Set([
    defaultWorkoutSetTypeId,
    ...workoutSetTypes.filter(workoutSetType => workoutSetType.isWorkingSet).map(workoutSetType => workoutSetType.id),
  ])
  const targetSets = plannedSets.filter(plannedSet => workingSetTypeIds.has(plannedSet.typeId)).length

  if (targetSets < 1) {
    throw new MissingWorkingSetError()
  }

  return {
    name: exercise.name,
    order: exercise.order,
    primaryMuscle: exercise.primaryMuscle,
    isBodyweight: exercise.isBodyweight,
    targetSets,
    minReps: exercise.minReps,
    maxReps: exercise.maxReps,
    targetRepsInReserve: exercise.targetRepsInReserve,
    restTimeInSeconds: exercise.restTimeInSeconds,
    weightIncrementInKg: exercise.weightIncrementInKg,
    plannedSets,
  }
}
