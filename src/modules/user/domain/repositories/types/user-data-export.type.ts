export interface ExportedFoodPortion {
  foodId: string
  foodName: string
  amountInGrams: number
  calories: number
  proteinsInGrams: number | null
  carbohydratesInGrams: number | null
  fatsInGrams: number | null
}

export interface UserDataExport {
  account: {
    id: string
    name: string
    email: string
    hasPassword: boolean
    authProviders: string[]
    createdAt: Date
  }
  profile: {
    goal: string
    activityLevel: string
    biologicalSex: string
    unitSystem: string
    birthDate: Date
    heightInCm: number
    currentWeightInKg: number
    targetWeightInKg: number | null
    bodyFatPercentage: number | null
    sweatLevel: string | null
    weightChangePace: string | null
    targetDate: Date | null
    approximateLocation: { latitude: number; longitude: number; updatedAt: Date } | null
    timezone: string
    locale: string
    language: string
  } | null
  dietPreference: {
    dietType: string
    allergies: string[]
    restrictions: string[]
    mealsPerDay: number
  } | null
  workoutPreference: {
    experienceLevel: string
    sessionsDuration: string
    availableDaysPerWeek: number
    availableWeekDays: string[]
    availableTimePerDayInSeconds: number
    emphasizedMuscles: string[]
    trainingStyle: string | null
    weeklyCardioMinutes: number | null
  } | null
  healthProfile: {
    reproductiveStatus: string
    pregnancyDueDate: Date | null
    hasDiabetes: boolean
    hasKidneyDisease: boolean
    fluidRestrictionInMl: number | null
    consentedAt: Date
  } | null
  macroTargetSettings: {
    allowsEvolutionSuggestions: boolean
    usesTrainingDayTargets: boolean
    calibrationAdjustmentInKcal: number
    calibratedAt: Date | null
  } | null
  macroTargetSuggestions: {
    status: string
    method: string
    currentCalories: number
    suggestedCalories: number
    observedWeeklyWeightChangeInKg: number
    expectedWeeklyWeightChangeInKg: number
    averageDailyIntakeInKcal: number | null
    weighInCount: number
    loggedDaysCount: number
    windowInDays: number
    createdAt: Date
    respondedAt: Date | null
  }[]
  dailyStepCounts: { date: Date; steps: number; source: string }[]
  weightLogs: { date: Date; weightInKg: number }[]
  bodyMeasurementLogs: { date: Date; measurements: { site: string; valueInCm: number }[] }[]
  hydrationLogs: {
    date: Date
    dailyGoalInMl: number
    totalConsumedInMl: number
    entries: { amountInMl: number; consumedAt: Date }[]
  }[]
  nutritionEntries: (ExportedFoodPortion & { consumedAt: Date; dietId: string | null; mealId: string | null })[]
  diets: {
    id: string
    name: string | null
    goal: string
    isActive: boolean
    createdAt: Date
    meals: {
      id: string
      name: string
      scheduledTimeInSeconds: number
      foods: ExportedFoodPortion[]
      recipeIds: string[]
    }[]
  }[]
  recipes: {
    id: string
    name: string
    description: string | null
    category: string | null
    coverImageUrl: string | null
    archivedAt: Date | null
    ingredients: ExportedFoodPortion[]
  }[]
  workoutPlans: {
    id: string
    name: string
    goal: string
    mode: string
    isActive: boolean
    createdAt: Date
    days: {
      id: string
      name: string
      weekDay: string
      isRest: boolean
      exercises: {
        id: string
        name: string
        order: number
        primaryMuscle: string | null
        isBodyweight: boolean
        targetSets: number
        minReps: number
        maxReps: number
        targetRepsInReserve: number | null
        restTimeInSeconds: number
        weightIncrementInKg: number
        archivedAt: Date | null
      }[]
    }[]
  }[]
  workoutSessions: {
    id: string
    workoutDayId: string
    startedAt: Date
    completedAt: Date | null
    totalRestedTimeInSeconds: number
    sets: {
      workoutExerciseId: string
      exerciseName: string
      order: number
      setTypeName: string
      isPlanned: boolean
      reps: number | null
      weightInKg: number | null
      repsInReserve: number | null
      notes: string | null
      completedAt: Date | null
    }[]
  }[]
  customWorkoutSetTypes: { id: string; name: string; isWorkingSet: boolean; archivedAt: Date | null }[]
}
