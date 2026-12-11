import type { Prisma } from "generated/prisma/client"
import type { ExportedFoodPortion, UserDataExport } from "../../domain/repositories/types/user-data-export.type"

const FOOD_SELECT = { select: { name: true } } as const

export const USER_DATA_EXPORT_INCLUDE = {
  authProviders: { select: { provider: true } },
  profile: true,
  dietPreference: true,
  workoutPreference: true,
  weightLogs: { orderBy: { date: "asc" } },
  bodyMeasurementLogs: { include: { bodyMeasurementEntries: true }, orderBy: { date: "asc" } },
  hydrationLogs: { include: { hydrationEntries: { orderBy: { consumedAt: "asc" } } }, orderBy: { date: "asc" } },
  nutritionEntries: { include: { food: FOOD_SELECT }, orderBy: { consumedAt: "asc" } },
  diets: {
    include: {
      meals: {
        include: { foods: { include: { food: FOOD_SELECT } }, recipes: { select: { recipeId: true } } },
        orderBy: { scheduledTimeInSeconds: "asc" },
      },
    },
    orderBy: { createdAt: "asc" },
  },
  recipes: { include: { ingredientFoods: { include: { food: FOOD_SELECT } } }, orderBy: { createdAt: "asc" } },
  workoutPlans: {
    include: { workoutDays: { include: { exercises: { orderBy: { order: "asc" } } } } },
    orderBy: { createdAt: "asc" },
  },
  workoutSessions: {
    include: {
      sets: {
        include: { type: { select: { name: true } }, workoutExercise: { select: { name: true } } },
        orderBy: [{ workoutExerciseId: "asc" }, { order: "asc" }],
      },
    },
    orderBy: { startedAt: "asc" },
  },
  workoutSetTypes: true,
  healthProfile: true,
  macroTargetSettings: true,
  macroTargetSuggestions: { orderBy: { createdAt: "asc" } },
  dailyStepCounts: { orderBy: { date: "asc" } },
} satisfies Prisma.UserInclude

type RawUserDataExport = Prisma.UserGetPayload<{ include: typeof USER_DATA_EXPORT_INCLUDE }>

interface RawFoodPortion {
  foodId: string
  amountInGrams: number
  calories: number
  proteinsInGrams: number | null
  carbohydratesInGrams: number | null
  fatsInGrams: number | null
  food: { name: Prisma.JsonValue }
}

const FALLBACK_NAME_LANGUAGES = ["pt", "en", "es"]

const resolveFoodName = (names: Prisma.JsonValue, language: string): string => {
  if (names === null || typeof names !== "object" || Array.isArray(names)) return ""

  for (const candidateLanguage of [language, ...FALLBACK_NAME_LANGUAGES]) {
    const value = names[candidateLanguage]
    const name = Array.isArray(value) ? value[0] : value

    if (typeof name === "string" && name.length > 0) return name
  }

  return ""
}

const toFoodPortion = (portion: RawFoodPortion, language: string): ExportedFoodPortion => ({
  foodId: portion.foodId,
  foodName: resolveFoodName(portion.food.name, language),
  amountInGrams: portion.amountInGrams,
  calories: portion.calories,
  proteinsInGrams: portion.proteinsInGrams,
  carbohydratesInGrams: portion.carbohydratesInGrams,
  fatsInGrams: portion.fatsInGrams,
})

export class UserDataExportMapper {
  static toExport(rawUser: RawUserDataExport): UserDataExport {
    const language = rawUser.profile?.language ?? "pt"

    return {
      account: {
        id: rawUser.id,
        name: rawUser.name,
        email: rawUser.email,
        hasPassword: rawUser.passwordHash !== null,
        authProviders: rawUser.authProviders.map(authProvider => authProvider.provider),
        createdAt: rawUser.createdAt,
      },
      profile: rawUser.profile && {
        goal: rawUser.profile.goal,
        activityLevel: rawUser.profile.activityLevel,
        biologicalSex: rawUser.profile.biologicalSex,
        unitSystem: rawUser.profile.unitSystem,
        birthDate: rawUser.profile.birthDate,
        heightInCm: rawUser.profile.heightInCm,
        currentWeightInKg: rawUser.profile.currentWeightInKg,
        targetWeightInKg: rawUser.profile.targetWeightInKg,
        bodyFatPercentage: rawUser.profile.bodyFatPercentage,
        sweatLevel: rawUser.profile.sweatLevel,
        weightChangePace: rawUser.profile.weightChangePace,
        targetDate: rawUser.profile.targetDate,
        approximateLocation:
          rawUser.profile.approximateLatitude === null ||
          rawUser.profile.approximateLongitude === null ||
          rawUser.profile.locationUpdatedAt === null
            ? null
            : {
                latitude: rawUser.profile.approximateLatitude,
                longitude: rawUser.profile.approximateLongitude,
                updatedAt: rawUser.profile.locationUpdatedAt,
              },
        timezone: rawUser.profile.timezone,
        locale: rawUser.profile.locale,
        language: rawUser.profile.language,
      },
      dietPreference: rawUser.dietPreference && {
        dietType: rawUser.dietPreference.dietType,
        allergies: rawUser.dietPreference.allergies,
        restrictions: rawUser.dietPreference.restrictions,
        mealsPerDay: rawUser.dietPreference.mealsPerDay,
      },
      workoutPreference: rawUser.workoutPreference && {
        experienceLevel: rawUser.workoutPreference.experienceLevel,
        sessionsDuration: rawUser.workoutPreference.sessionsDuration,
        availableDaysPerWeek: rawUser.workoutPreference.availableDaysPerWeek,
        availableWeekDays: rawUser.workoutPreference.availableWeekDays,
        availableTimePerDayInSeconds: rawUser.workoutPreference.availableTimePerDayInSeconds,
        emphasizedMuscles: rawUser.workoutPreference.emphasizedMuscles,
        trainingStyle: rawUser.workoutPreference.trainingStyle,
        weeklyCardioMinutes: rawUser.workoutPreference.weeklyCardioMinutes,
      },
      healthProfile: rawUser.healthProfile && {
        reproductiveStatus: rawUser.healthProfile.reproductiveStatus,
        pregnancyDueDate: rawUser.healthProfile.pregnancyDueDate,
        hasDiabetes: rawUser.healthProfile.hasDiabetes,
        hasKidneyDisease: rawUser.healthProfile.hasKidneyDisease,
        fluidRestrictionInMl: rawUser.healthProfile.fluidRestrictionInMl,
        consentedAt: rawUser.healthProfile.consentedAt,
      },
      macroTargetSettings: rawUser.macroTargetSettings && {
        allowsEvolutionSuggestions: rawUser.macroTargetSettings.allowsEvolutionSuggestions,
        usesTrainingDayTargets: rawUser.macroTargetSettings.usesTrainingDayTargets,
        calibrationAdjustmentInKcal: rawUser.macroTargetSettings.calibrationAdjustmentInKcal,
        calibratedAt: rawUser.macroTargetSettings.calibratedAt,
      },
      macroTargetSuggestions: rawUser.macroTargetSuggestions.map(suggestion => ({
        status: suggestion.status,
        method: suggestion.method,
        currentCalories: suggestion.currentCalories,
        suggestedCalories: suggestion.suggestedCalories,
        observedWeeklyWeightChangeInKg: suggestion.observedWeeklyWeightChangeInKg,
        expectedWeeklyWeightChangeInKg: suggestion.expectedWeeklyWeightChangeInKg,
        averageDailyIntakeInKcal: suggestion.averageDailyIntakeInKcal,
        weighInCount: suggestion.weighInCount,
        loggedDaysCount: suggestion.loggedDaysCount,
        windowInDays: suggestion.windowInDays,
        createdAt: suggestion.createdAt,
        respondedAt: suggestion.respondedAt,
      })),
      dailyStepCounts: rawUser.dailyStepCounts.map(stepCount => ({
        date: stepCount.date,
        steps: stepCount.steps,
        source: stepCount.source,
      })),
      weightLogs: rawUser.weightLogs.map(weightLog => ({ date: weightLog.date, weightInKg: weightLog.weightInKg })),
      bodyMeasurementLogs: rawUser.bodyMeasurementLogs.map(bodyMeasurementLog => ({
        date: bodyMeasurementLog.date,
        measurements: bodyMeasurementLog.bodyMeasurementEntries.map(entry => ({
          site: entry.site,
          valueInCm: entry.valueInCm,
        })),
      })),
      hydrationLogs: rawUser.hydrationLogs.map(hydrationLog => ({
        date: hydrationLog.date,
        dailyGoalInMl: hydrationLog.dailyGoalInMl,
        totalConsumedInMl: hydrationLog.totalConsumedInMl,
        entries: hydrationLog.hydrationEntries.map(entry => ({
          amountInMl: entry.amountInMl,
          consumedAt: entry.consumedAt,
        })),
      })),
      nutritionEntries: rawUser.nutritionEntries.map(nutritionEntry => ({
        ...toFoodPortion(nutritionEntry, language),
        consumedAt: nutritionEntry.consumedAt,
        dietId: nutritionEntry.dietId,
        mealId: nutritionEntry.mealId,
      })),
      diets: rawUser.diets.map(diet => ({
        id: diet.id,
        name: diet.name,
        goal: diet.goal,
        isActive: diet.isActive,
        createdAt: diet.createdAt,
        meals: diet.meals.map(meal => ({
          id: meal.id,
          name: meal.name,
          scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
          foods: meal.foods.map(mealFood => toFoodPortion(mealFood, language)),
          recipeIds: meal.recipes.map(mealRecipe => mealRecipe.recipeId),
        })),
      })),
      recipes: rawUser.recipes.map(recipe => ({
        id: recipe.id,
        name: recipe.name,
        description: recipe.description,
        category: recipe.category,
        coverImageUrl: recipe.coverImageUrl,
        archivedAt: recipe.archivedAt,
        ingredients: recipe.ingredientFoods.map(ingredient => toFoodPortion(ingredient, language)),
      })),
      workoutPlans: rawUser.workoutPlans.map(workoutPlan => ({
        id: workoutPlan.id,
        name: workoutPlan.name,
        goal: workoutPlan.goal,
        mode: workoutPlan.mode,
        isActive: workoutPlan.isActive,
        createdAt: workoutPlan.createdAt,
        days: workoutPlan.workoutDays.map(workoutDay => ({
          id: workoutDay.id,
          name: workoutDay.name,
          weekDay: workoutDay.weekDay,
          isRest: workoutDay.isRest,
          exercises: workoutDay.exercises.map(exercise => ({
            id: exercise.id,
            name: exercise.name,
            order: exercise.order,
            primaryMuscle: exercise.primaryMuscle,
            isBodyweight: exercise.isBodyweight,
            targetSets: exercise.targetSets,
            minReps: exercise.minReps,
            maxReps: exercise.maxReps,
            targetRepsInReserve: exercise.targetRepsInReserve,
            restTimeInSeconds: exercise.restTimeInSeconds,
            weightIncrementInKg: exercise.weightIncrementInKg,
            archivedAt: exercise.archivedAt,
          })),
        })),
      })),
      workoutSessions: rawUser.workoutSessions.map(workoutSession => ({
        id: workoutSession.id,
        workoutDayId: workoutSession.workoutDayId,
        startedAt: workoutSession.startedAt,
        completedAt: workoutSession.completedAt,
        totalRestedTimeInSeconds: workoutSession.totalRestedTimeInSeconds,
        sets: workoutSession.sets.map(workoutSet => ({
          workoutExerciseId: workoutSet.workoutExerciseId,
          exerciseName: workoutSet.workoutExercise.name,
          order: workoutSet.order,
          setTypeName: workoutSet.type.name,
          isPlanned: workoutSet.isPlanned,
          reps: workoutSet.reps,
          weightInKg: workoutSet.weightInKg,
          repsInReserve: workoutSet.repsInReserve,
          notes: workoutSet.notes,
          completedAt: workoutSet.completedAt,
        })),
      })),
      customWorkoutSetTypes: rawUser.workoutSetTypes.map(workoutSetType => ({
        id: workoutSetType.id,
        name: workoutSetType.name,
        isWorkingSet: workoutSetType.isWorkingSet,
        archivedAt: workoutSetType.archivedAt,
      })),
    }
  }
}
