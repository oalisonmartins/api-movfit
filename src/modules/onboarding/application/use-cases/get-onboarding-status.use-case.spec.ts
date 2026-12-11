import { Test } from "@nestjs/testing"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import type { BodyMeasurementLog } from "src/modules/body-measurement/domain/entities/body-measurement-log.entity"
import { BodyMeasurementLogRepository } from "src/modules/body-measurement/domain/repositories/body-measurement-log.repository"
import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { OnboardingService } from "../services/onboarding.service"
import { GetOnboardingStatusUseCase } from "./get-onboarding-status.use-case"

const USER_ID = "user-1"

const profile: Profile = {
  id: "profile-1",
  userId: USER_ID,
  goal: "MAINTENANCE",
  activityLevel: "MODERATELY_ACTIVE",
  biologicalSex: "MALE",
  unitSystem: "METRIC",
  birthDate: new Date("1996-01-01T00:00:00.000Z"),
  heightInCm: 180,
  currentWeightInKg: 80,
  targetWeightInKg: null,
  bodyFatPercentage: null,
  sweatLevel: null,
  weightChangePace: null,
  targetDate: null,
  approximateLatitude: null,
  approximateLongitude: null,
  locationUpdatedAt: null,
  timezone: "America/Sao_Paulo",
  language: "pt",
  locale: "pt-BR",
  createdAt: new Date(),
  updatedAt: new Date(),
}

const dietPreference: DietPreference = {
  id: "diet-preference-1",
  userId: USER_ID,
  dietType: "STANDARD",
  allergies: [],
  restrictions: [],
  mealsPerDay: 4,
  createdAt: new Date(),
  updatedAt: new Date(),
}

const workoutPreference: WorkoutPreference = {
  id: "workout-preference-1",
  userId: USER_ID,
  experienceLevel: "INTERMEDIATE",
  sessionsDuration: "MEDIUM",
  availableDaysPerWeek: 4,
  availableWeekDays: ["MONDAY", "TUESDAY", "THURSDAY", "FRIDAY"],
  availableTimePerDayInSeconds: 4200,
  emphasizedMuscles: [],
  trainingStyle: null,
  weeklyCardioMinutes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
}

const bodyMeasurementLog: BodyMeasurementLog = {
  id: "body-measurement-log-1",
  userId: USER_ID,
  date: new Date("2026-01-16T00:00:00.000Z"),
  bodyMeasurementEntries: [],
  createdAt: new Date(),
  updatedAt: new Date(),
}

interface SutOptions {
  hasCompletedOnboarding?: boolean
  profile?: Profile | null
  dietPreference?: DietPreference | null
  workoutPreference?: WorkoutPreference | null
  bodyMeasurementLog?: BodyMeasurementLog | null
}

const makeSut = async (options: SutOptions = {}) => {
  const userRepository = { markOnboardingAsCompleted: jest.fn().mockResolvedValue(undefined) }
  const onboardingService = { hasCompleted: jest.fn().mockResolvedValue(options.hasCompletedOnboarding ?? false) }
  const profileRepository = { findOne: jest.fn().mockResolvedValue(options.profile ?? null) }
  const dietPreferenceRepository = { findOne: jest.fn().mockResolvedValue(options.dietPreference ?? null) }
  const workoutPreferenceRepository = { findOne: jest.fn().mockResolvedValue(options.workoutPreference ?? null) }
  const bodyMeasurementLogRepository = {
    findLatestByUserId: jest.fn().mockResolvedValue(options.bodyMeasurementLog ?? null),
  }

  const module = await Test.createTestingModule({
    providers: [
      GetOnboardingStatusUseCase,
      { provide: UserRepository, useValue: userRepository },
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: DietPreferenceRepository, useValue: dietPreferenceRepository },
      { provide: WorkoutPreferenceRepository, useValue: workoutPreferenceRepository },
      { provide: BodyMeasurementLogRepository, useValue: bodyMeasurementLogRepository },
      { provide: OnboardingService, useValue: onboardingService },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return {
    sut: module.get(GetOnboardingStatusUseCase),
    userRepository,
    onboardingService,
    profileRepository,
    dietPreferenceRepository,
    workoutPreferenceRepository,
    bodyMeasurementLogRepository,
  }
}

describe("GetOnboardingStatusUseCase", () => {
  it("should report every step as completed when the user is flagged, even without the optional step", async () => {
    const { sut, userRepository, onboardingService, bodyMeasurementLogRepository, profileRepository } = await makeSut({
      hasCompletedOnboarding: true,
      profile,
      dietPreference,
      workoutPreference,
    })

    const result = await sut.execute()

    expect(onboardingService.hasCompleted).toHaveBeenCalledWith(USER_ID)
    expect(profileRepository.findOne).toHaveBeenCalledWith(USER_ID)
    expect(bodyMeasurementLogRepository.findLatestByUserId).toHaveBeenCalledWith({ userId: USER_ID })
    expect(userRepository.markOnboardingAsCompleted).not.toHaveBeenCalled()
    expect(result).toStrictEqual({
      totalSteps: 4,
      totalCompletedSteps: 4,
      totalRemainingSteps: 0,
      isOnboardingCompleted: true,
      statusByStep: {
        profile: { isCompleted: true, isOptional: false },
        dietPreference: { isCompleted: true, isOptional: false },
        workoutPreference: { isCompleted: true, isOptional: false },
        bodyMeasurement: { isCompleted: false, isOptional: true },
      },
    })
  })

  it("should count the remaining steps when the onboarding is partially completed", async () => {
    const { sut, userRepository } = await makeSut({ profile, bodyMeasurementLog })

    const result = await sut.execute()

    expect(userRepository.markOnboardingAsCompleted).not.toHaveBeenCalled()
    expect(result).toStrictEqual({
      totalSteps: 4,
      totalCompletedSteps: 2,
      totalRemainingSteps: 2,
      isOnboardingCompleted: false,
      statusByStep: {
        profile: { isCompleted: true, isOptional: false },
        dietPreference: { isCompleted: false, isOptional: false },
        workoutPreference: { isCompleted: false, isOptional: false },
        bodyMeasurement: { isCompleted: true, isOptional: true },
      },
    })
  })

  it("should report no completed steps for a new user", async () => {
    const { sut } = await makeSut()

    const result = await sut.execute()

    expect(result).toStrictEqual({
      totalSteps: 4,
      totalCompletedSteps: 0,
      totalRemainingSteps: 4,
      isOnboardingCompleted: false,
      statusByStep: {
        profile: { isCompleted: false, isOptional: false },
        dietPreference: { isCompleted: false, isOptional: false },
        workoutPreference: { isCompleted: false, isOptional: false },
        bodyMeasurement: { isCompleted: false, isOptional: true },
      },
    })
  })

  it("should mark the onboarding as completed when every step exists but the user is not flagged yet", async () => {
    const { sut, userRepository } = await makeSut({ profile, dietPreference, workoutPreference, bodyMeasurementLog })

    const result = await sut.execute()

    expect(userRepository.markOnboardingAsCompleted).toHaveBeenCalledTimes(1)
    expect(userRepository.markOnboardingAsCompleted).toHaveBeenCalledWith(USER_ID)
    expect(result).toStrictEqual({
      totalSteps: 4,
      totalCompletedSteps: 4,
      totalRemainingSteps: 0,
      isOnboardingCompleted: true,
      statusByStep: {
        profile: { isCompleted: true, isOptional: false },
        dietPreference: { isCompleted: true, isOptional: false },
        workoutPreference: { isCompleted: true, isOptional: false },
        bodyMeasurement: { isCompleted: true, isOptional: true },
      },
    })
  })

  it("should propagate UserNotFoundError from the onboarding service", async () => {
    const { sut, onboardingService, userRepository } = await makeSut()
    onboardingService.hasCompleted.mockRejectedValueOnce(new UserNotFoundError())

    await expect(sut.execute()).rejects.toBeInstanceOf(UserNotFoundError)
    expect(userRepository.markOnboardingAsCompleted).not.toHaveBeenCalled()
  })
})
