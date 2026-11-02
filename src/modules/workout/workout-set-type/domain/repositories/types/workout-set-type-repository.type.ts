export interface FindAvailableWorkoutSetTypesByIdsInput {
  workoutSetTypeIds: string[]
  userId: string
}

export interface FindCustomWorkoutSetTypeByIdInput {
  workoutSetTypeId: string
  userId: string
}

export interface FindCustomWorkoutSetTypeByNameInput {
  name: string
  userId: string
}

export interface CreateWorkoutSetTypeRepositoryInput {
  userId: string
  name: string
  isWorkingSet: boolean
}

export interface RestoreWorkoutSetTypeRepositoryInput {
  workoutSetTypeId: string
  name: string
  isWorkingSet: boolean
}

export interface ReplaceWorkoutSetTypeInPlannedSetsInput {
  fromWorkoutSetTypeId: string
  toWorkoutSetTypeId: string
}
