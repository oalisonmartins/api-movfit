import { Test } from "@nestjs/testing"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository"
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
  createdAt: new Date(),
  updatedAt: new Date(),
}

const makeSut = async () => {
  const macroTargetRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    upsert: jest.fn(async input => ({ id: "macro-target-1", createdAt: new Date(), updatedAt: new Date(), ...input })),
  }

  const module = await Test.createTestingModule({
    providers: [MacroTargetService, { provide: MacroTargetRepository, useValue: macroTargetRepository }],
  }).compile()

  return { sut: module.get(MacroTargetService), macroTargetRepository }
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

    const { macroTarget } = await sut.getOrCalculate({ userId: USER_ID, profile: makeProfile(), workoutPreference })

    expect(macroTargetRepository.upsert).toHaveBeenCalledTimes(1)
    expect(macroTarget.calories).toBeGreaterThan(0)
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
})
