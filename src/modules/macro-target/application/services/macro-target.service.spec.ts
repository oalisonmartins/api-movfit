import { Test } from "@nestjs/testing"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository"
import { MacroTargetContextRepository } from "../../domain/repositories/macro-target-context.repository"
import type { MacroTargetContext } from "../../domain/repositories/types/macro-target-context.type"
import { MacroTargetService } from "./macro-target.service"

const USER_ID = "user-1"

const makeProfile = (overrides: Partial<Profile> = {}): Profile => ({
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
  ...overrides,
})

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

const emptyContext: MacroTargetContext = {
  healthProfile: null,
  bodyMeasurements: { neckInCm: null, waistInCm: null, abdomenInCm: null, hipsInCm: null },
  dailySteps: [],
  settings: null,
}

const makeSut = async (context: MacroTargetContext = emptyContext) => {
  const macroTargetRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    upsert: jest.fn(async input => ({ id: "macro-target-1", createdAt: new Date(), updatedAt: new Date(), ...input })),
  }
  const macroTargetContextRepository = { findContext: jest.fn().mockResolvedValue(context) }

  const module = await Test.createTestingModule({
    providers: [
      MacroTargetService,
      { provide: MacroTargetRepository, useValue: macroTargetRepository },
      { provide: MacroTargetContextRepository, useValue: macroTargetContextRepository },
    ],
  }).compile()

  return { sut: module.get(MacroTargetService), macroTargetRepository, macroTargetContextRepository }
}

describe("MacroTargetService", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date("2026-06-01T12:00:00.000Z") })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("creates the target when the user has none", async () => {
    const { sut, macroTargetRepository } = await makeSut()

    const { macroTarget, confidence } = await sut.getOrCalculate({
      userId: USER_ID,
      profile: makeProfile(),
      workoutPreference,
    })

    expect(macroTargetRepository.upsert).toHaveBeenCalledTimes(1)
    expect(macroTarget.calories).toBeGreaterThan(0)
    expect(confidence.level).toBe("LOW")
  })

  it("keeps the stored target when nothing changed", async () => {
    const { sut, macroTargetRepository } = await makeSut()
    const { macroTarget } = await sut.getOrCalculate({ userId: USER_ID, profile: makeProfile(), workoutPreference })
    macroTargetRepository.findOne.mockResolvedValue({ ...macroTarget, userId: USER_ID })
    macroTargetRepository.upsert.mockClear()

    await sut.getOrCalculate({ userId: USER_ID, profile: makeProfile(), workoutPreference })

    expect(macroTargetRepository.upsert).not.toHaveBeenCalled()
  })

  it("recalculates the stored target when the weight changes", async () => {
    const { sut, macroTargetRepository } = await makeSut()
    const { macroTarget: previous } = await sut.getOrCalculate({
      userId: USER_ID,
      profile: makeProfile(),
      workoutPreference,
    })
    macroTargetRepository.findOne.mockResolvedValue({ ...previous, userId: USER_ID })

    const { macroTarget } = await sut.getOrCalculate({
      userId: USER_ID,
      profile: makeProfile({ currentWeightInKg: 90 }),
      workoutPreference,
    })

    expect(macroTargetRepository.upsert).toHaveBeenCalledTimes(2)
    expect(macroTarget.calories).toBeGreaterThan(previous.calories)
  })

  it("applies the accepted calibration and reports high confidence", async () => {
    const { sut: baseline } = await makeSut()
    const { macroTarget: uncalibrated } = await baseline.getOrCalculate({
      userId: USER_ID,
      profile: makeProfile(),
      workoutPreference,
    })

    const { sut } = await makeSut({
      ...emptyContext,
      settings: {
        userId: USER_ID,
        allowsEvolutionSuggestions: true,
        usesTrainingDayTargets: false,
        calibrationAdjustmentInKcal: -150,
        calibratedAt: new Date("2026-05-20T00:00:00.000Z"),
      },
    })
    const { macroTarget, confidence } = await sut.getOrCalculate({
      userId: USER_ID,
      profile: makeProfile(),
      workoutPreference,
    })

    expect(macroTarget.calories).toBe(uncalibrated.calories - 150)
    expect(confidence.level).toBe("HIGH")
  })

  it("estimates the body fat from measurements and uses the step average", async () => {
    const { sut } = await makeSut({
      ...emptyContext,
      bodyMeasurements: { neckInCm: 38, waistInCm: null, abdomenInCm: 85, hipsInCm: null },
      dailySteps: Array.from({ length: 10 }, (_, index) => ({
        date: new Date(Date.UTC(2026, 4, 20 + index)),
        steps: 11000,
      })),
    })

    const { confidence } = await sut.getOrCalculate({ userId: USER_ID, profile: makeProfile(), workoutPreference })

    expect(confidence.level).toBe("MEDIUM")
    expect(confidence.missingData).not.toContain("BODY_FAT_PERCENTAGE")
    expect(confidence.missingData).not.toContain("DAILY_STEPS")
  })

  it("simulates another calibration without saving", async () => {
    const { sut, macroTargetRepository } = await makeSut()

    const current = await sut.calculateForUser({ userId: USER_ID, profile: makeProfile(), workoutPreference })
    const simulated = await sut.calculateForUser({
      userId: USER_ID,
      profile: makeProfile(),
      workoutPreference,
      calibrationAdjustmentInKcal: 120,
    })

    expect(simulated.calculation.calories).toBe(current.calculation.calories + 120)
    expect(macroTargetRepository.upsert).not.toHaveBeenCalled()
  })
})
