import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { DuplicatedMeasuredMuscleError } from "src/modules/body-measurement/application/errors/duplicated-measured-muscle.error"
import { InconsistentAvailableDaysPerWeekError } from "src/modules/workout/application/errors/inconsistent-available-days-per-week.error"
import { OnboardingAlreadyCompletedError } from "../../errors/onboarding-already-completed.error"
import type { CompleteOnboardingSetupInput } from "../../types/complete-onboarding-setup.type"
import { CompleteOnboardingSetupUseCase } from "../complete-onboarding-setup.use-case"

const USER_ID = "user-1"

const makeInput = (overrides: Partial<CompleteOnboardingSetupInput> = {}): CompleteOnboardingSetupInput => ({
  profile: {
    activityLevel: "MODERATELY_ACTIVE",
    biologicalSex: "MALE",
    birthDate: new Date("1995-05-10T00:00:00.000Z"),
    currentWeightInKg: 78.4,
    heightInCm: 178,
    targetWeightInKg: 74,
    timezone: "America/Sao_Paulo",
    language: "pt",
    locale: "pt-BR",
    unitSystem: "METRIC",
  },
  dietPreference: {
    goal: "CUTTING",
    dietType: "STANDARD",
    generationType: "MANUAL",
    mealsPerDay: 4,
    allergies: [],
    restrictions: [],
  },
  workoutPreference: {
    goal: "HYPERTROPHY",
    experienceLevel: "INTERMEDIATE",
    sessionsDuration: "MEDIUM",
    availableDaysPerWeek: 4,
    availableTimePerDayInSeconds: 4200,
    emphasizedMuscles: ["CHEST"],
  },
  bodyMeasurement: {
    date: new Date("2026-01-16T15:45:00.000Z"),
    measurements: [{ muscle: "CHEST", valueInCm: 104.5 }],
  },
  ...overrides,
})

const makeProfile = () => ({
  id: "profile-1",
  userId: USER_ID,
  activityLevel: "MODERATELY_ACTIVE",
  biologicalSex: "MALE",
  unitSystem: "METRIC",
  birthDate: new Date("1995-05-10T00:00:00.000Z"),
  heightInCm: 178,
  currentWeightInKg: 78.4,
  targetWeightInKg: 74,
  timezone: "America/Sao_Paulo",
  language: "pt",
  locale: "pt-BR",
  createdAt: new Date(),
  updatedAt: new Date(),
})

const makeDietPreference = () => ({
  id: "diet-preference-1",
  userId: USER_ID,
  goal: "CUTTING",
  dietType: "STANDARD",
  generationType: "MANUAL",
  mealsPerDay: 4,
  allergies: [],
  restrictions: [],
  createdAt: new Date(),
  updatedAt: new Date(),
})

const makeWorkoutPreference = () => ({
  id: "workout-preference-1",
  userId: USER_ID,
  goal: "HYPERTROPHY",
  experienceLevel: "INTERMEDIATE",
  sessionsDuration: "MEDIUM",
  availableDaysPerWeek: 4,
  availableTimePerDayInSeconds: 4200,
  emphasizedMuscles: ["CHEST"],
  createdAt: new Date(),
  updatedAt: new Date(),
})

const makeWeightLog = () => ({
  id: "weight-log-1",
  userId: USER_ID,
  date: new Date("2026-01-16T00:00:00.000Z"),
  weightInKg: 78.4,
})

const makeBodyMeasurementLog = () => ({
  id: "body-measurement-log-1",
  userId: USER_ID,
  date: new Date("2026-01-16T00:00:00.000Z"),
  bodyMeasurementEntries: [
    {
      id: "entry-1",
      muscle: "CHEST",
      valueInCm: 104.5,
      userId: USER_ID,
      bodyMeasurementLogId: "body-measurement-log-1",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  createdAt: new Date(),
  updatedAt: new Date(),
})

const makeSut = ({ user = { id: USER_ID, hasCompletedOnboarding: false } }: { user?: unknown } = {}) => {
  const transaction = { run: jest.fn(callback => callback({})) }
  const userRepository = { findOneById: jest.fn().mockResolvedValue(user), update: jest.fn() }
  const profileRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue(makeProfile()),
  }
  const dietPreferenceRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue(makeDietPreference()),
  }
  const workoutPreferenceRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue(makeWorkoutPreference()),
  }
  const bodyMeasurementLogRepository = {
    findOneByDate: jest.fn().mockResolvedValue(null),
    upsert: jest.fn().mockResolvedValue(makeBodyMeasurementLog()),
  }
  const weightLogRepository = {
    findLatestByUserId: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue(makeWeightLog()),
  }
  const requestContext = { getUserId: jest.fn().mockReturnValue(USER_ID) }

  const sut = new CompleteOnboardingSetupUseCase(
    transaction as any,
    userRepository as any,
    profileRepository as any,
    dietPreferenceRepository as any,
    workoutPreferenceRepository as any,
    bodyMeasurementLogRepository as any,
    weightLogRepository as any,
    requestContext as any,
  )

  return {
    sut,
    transaction,
    userRepository,
    profileRepository,
    dietPreferenceRepository,
    workoutPreferenceRepository,
    bodyMeasurementLogRepository,
    weightLogRepository,
  }
}

describe("CompleteOnboardingSetupUseCase", () => {
  it("creates every onboarding entity inside a single transaction and marks the onboarding as completed", async () => {
    const { sut, transaction, userRepository, profileRepository, bodyMeasurementLogRepository, weightLogRepository } =
      makeSut()
    const input = makeInput()

    const result = await sut.execute(input)

    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(profileRepository.create).toHaveBeenCalledWith(USER_ID, input.profile)
    expect(bodyMeasurementLogRepository.upsert).toHaveBeenCalledWith({
      userId: USER_ID,
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [{ muscle: "CHEST", valueInCm: 104.5 }],
    })
    expect(weightLogRepository.create).toHaveBeenCalledWith({
      userId: USER_ID,
      date: new Date("2026-01-16T00:00:00.000Z"),
      weightInKg: 78.4,
    })
    expect(userRepository.update).toHaveBeenCalledWith(USER_ID, { hasCompletedOnboarding: true })
    expect(result.profile.id).toBe("profile-1")
    expect(result.dietPreference.id).toBe("diet-preference-1")
    expect(result.workoutPreference.id).toBe("workout-preference-1")
    expect(result.bodyMeasurementLog.totalMeasurements).toBe(1)
    expect(result.weightLog.id).toBe("weight-log-1")
  })

  it("keeps the existing weight log instead of creating a new one", async () => {
    const { sut, weightLogRepository } = makeSut()
    weightLogRepository.findLatestByUserId.mockResolvedValue(makeWeightLog())

    await sut.execute(makeInput())

    expect(weightLogRepository.create).not.toHaveBeenCalled()
  })

  it("registers an empty body measurement log when the optional step is skipped", async () => {
    const { sut, bodyMeasurementLogRepository } = makeSut()

    await sut.execute(makeInput({ bodyMeasurement: undefined }))

    expect(bodyMeasurementLogRepository.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ userId: USER_ID, measurements: [] }),
    )
  })

  it("keeps entities that already exist instead of creating them again", async () => {
    const { sut, profileRepository, dietPreferenceRepository } = makeSut()
    profileRepository.findOne.mockResolvedValue(makeProfile())

    await sut.execute(makeInput())

    expect(profileRepository.create).not.toHaveBeenCalled()
    expect(dietPreferenceRepository.create).toHaveBeenCalledTimes(1)
  })

  it("throws when the user does not exist", async () => {
    const { sut } = makeSut({ user: null })

    await expect(sut.execute(makeInput())).rejects.toBeInstanceOf(UserNotFoundError)
  })

  it("throws when the onboarding was already completed", async () => {
    const { sut, transaction } = makeSut({ user: { id: USER_ID, hasCompletedOnboarding: true } })

    await expect(sut.execute(makeInput())).rejects.toBeInstanceOf(OnboardingAlreadyCompletedError)
    expect(transaction.run).not.toHaveBeenCalled()
  })

  it("validates the workout preference before opening the transaction", async () => {
    const { sut, transaction } = makeSut()
    const input = makeInput()
    input.workoutPreference.availableDaysPerWeek = 8

    await expect(sut.execute(input)).rejects.toBeInstanceOf(InconsistentAvailableDaysPerWeekError)
    expect(transaction.run).not.toHaveBeenCalled()
  })

  it("rejects duplicated measured muscles", async () => {
    const { sut, transaction } = makeSut()
    const input = makeInput({
      bodyMeasurement: {
        measurements: [
          { muscle: "CHEST", valueInCm: 104 },
          { muscle: "CHEST", valueInCm: 105 },
        ],
      },
    })

    await expect(sut.execute(input)).rejects.toBeInstanceOf(DuplicatedMeasuredMuscleError)
    expect(transaction.run).not.toHaveBeenCalled()
  })
})
