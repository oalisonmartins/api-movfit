import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { DuplicatedMeasuredMuscleError } from "src/modules/body-measurement/application/errors/duplicated-measured-muscle.error"
import { MeasurementValueOutOfRangeError } from "src/modules/body-measurement/application/errors/measurement-value-out-of-range.error"
import { InvalidBirthDateError } from "src/modules/profile/application/errors/invalid-birth-date.error"
import { InvalidHeightError } from "src/modules/profile/application/errors/invalid-height.error"
import { InvalidWeightError } from "src/modules/profile/application/errors/invalid-weight.error"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { InconsistentAvailableDaysPerWeekError } from "src/modules/workout/application/errors/inconsistent-available-days-per-week.error"
import { InvalidAvailableWeekDaysError } from "src/modules/workout/application/errors/invalid-available-week-days.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { OnboardingAlreadyCompletedError } from "../errors/onboarding-already-completed.error"
import type { CompleteOnboardingInput } from "../types/complete-onboarding-setup.type"
import { CompleteOnboardingUseCase } from "./complete-onboarding.use-case"

describe("CompleteOnboardingUseCase", () => {
  let completeOnboardingUseCase: CompleteOnboardingUseCase
  let userRepository: UserRepository

  const frozenDate = new Date("2026-01-16T15:45:00.000Z")

  const mockedUser: User = {
    id: "user-1",
    name: "user",
    email: "user@email.test",
    passwordHash: "hash_da_senha",
    hasCompletedOnboarding: false,
    lastWeightReminderSentAt: null,
    passwordChangedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const makeInput = (overrides: Partial<CompleteOnboardingInput> = {}): CompleteOnboardingInput => ({
    profile: {
      goal: "LOSE_FAT",
      activityLevel: "MODERATELY_ACTIVE",
      biologicalSex: "MALE",
      birthDate: new Date("1995-05-10T00:00:00.000Z"),
      currentWeight: 78.4,
      height: 178,
      targetWeight: 74,
      timezone: "America/Sao_Paulo",
      language: "pt",
      locale: "pt-BR",
      unitSystem: "METRIC",
    },
    dietPreference: {
      dietType: "STANDARD",
      mealsPerDay: 4,
      allergies: [],
      restrictions: [],
    },
    workoutPreference: {
      experienceLevel: "INTERMEDIATE",
      sessionsDuration: "MEDIUM",
      availableDaysPerWeek: 4,
      availableTimePerDayInSeconds: 4200,
      emphasizedMuscles: ["CHEST"],
    },
    measurements: [{ site: "CHEST", value: 104.5 }],
    ...overrides,
  })

  beforeEach(async () => {
    jest.useFakeTimers()
    jest.setSystemTime(frozenDate)

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompleteOnboardingUseCase,
        {
          provide: UserRepository,
          useValue: {
            findOneById: jest.fn().mockResolvedValue(mockedUser),
            completeOnboarding: jest.fn(),
          },
        },
        {
          provide: RequestContextService,
          useValue: {
            getUserId: jest.fn().mockReturnValue(mockedUser.id),
          },
        },
      ],
    }).compile()

    completeOnboardingUseCase = module.get(CompleteOnboardingUseCase)
    userRepository = module.get(UserRepository)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("Deve persistir todas as etapas usando o dia atual no fuso do profile", async () => {
    const input = makeInput()

    await completeOnboardingUseCase.execute(input)

    expect(userRepository.completeOnboarding).toHaveBeenCalledWith({
      userId: mockedUser.id,
      date: new Date("2026-01-16T00:00:00.000Z"),
      profile: {
        goal: "LOSE_FAT",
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
      dietPreference: input.dietPreference,
      workoutPreference: {
        ...input.workoutPreference,
        availableDaysPerWeek: 4,
        availableWeekDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY"],
      },
      measurements: [{ site: "CHEST", valueInCm: 104.5 }],
    })
  })

  it("Deve rejeitar peso, altura e data de nascimento fora dos limites", async () => {
    const withProfile = (overrides: Partial<CompleteOnboardingInput["profile"]>) => {
      const input = makeInput()

      return { ...input, profile: { ...input.profile, ...overrides } }
    }

    await expect(completeOnboardingUseCase.execute(withProfile({ currentWeight: -50 }))).rejects.toThrow(
      InvalidWeightError,
    )
    await expect(completeOnboardingUseCase.execute(withProfile({ height: 20 }))).rejects.toThrow(InvalidHeightError)
    await expect(
      completeOnboardingUseCase.execute(withProfile({ birthDate: new Date("2090-01-01T00:00:00.000Z") })),
    ).rejects.toThrow(InvalidBirthDateError)
    expect(userRepository.completeOnboarding).not.toHaveBeenCalled()
  })

  it("Deve persistir os dias da semana escolhidos e derivar a quantidade de dias", async () => {
    const input = makeInput()
    input.workoutPreference = {
      ...input.workoutPreference,
      availableDaysPerWeek: undefined,
      availableWeekDays: ["SATURDAY", "MONDAY", "WEDNESDAY"],
    }

    await completeOnboardingUseCase.execute(input)

    const [persisted] = jest.mocked(userRepository.completeOnboarding).mock.calls[0]
    expect(persisted.workoutPreference.availableWeekDays).toEqual(["MONDAY", "WEDNESDAY", "SATURDAY"])
    expect(persisted.workoutPreference.availableDaysPerWeek).toBe(3)
  })

  it("Deve rejeitar dias da semana repetidos", async () => {
    const input = makeInput()
    input.workoutPreference = {
      ...input.workoutPreference,
      availableDaysPerWeek: undefined,
      availableWeekDays: ["MONDAY", "MONDAY"],
    }

    await expect(completeOnboardingUseCase.execute(input)).rejects.toBeInstanceOf(InvalidAvailableWeekDaysError)

    expect(userRepository.completeOnboarding).not.toHaveBeenCalled()
  })

  it("Deve converter perfil e medidas enviados no sistema imperial para o sistema métrico", async () => {
    const input = makeInput({ measurements: [{ site: "WAIST", value: 32 }] })
    input.profile = {
      ...input.profile,
      unitSystem: "IMPERIAL",
      height: 70,
      currentWeight: 180,
      targetWeight: undefined,
    }

    await completeOnboardingUseCase.execute(input)

    const [persisted] = jest.mocked(userRepository.completeOnboarding).mock.calls[0]
    expect(persisted.profile.unitSystem).toBe("IMPERIAL")
    expect(persisted.profile.heightInCm).toBe(178)
    expect(persisted.profile.currentWeightInKg).toBeCloseTo(81.6466, 4)
    expect(persisted.profile.targetWeightInKg).toBeUndefined()
    expect(persisted.measurements).toEqual([{ site: "WAIST", valueInCm: 81.28 }])
  })

  it("Deve rejeitar medidas fora da faixa válida após a conversão", async () => {
    const input = makeInput({ measurements: [{ site: "WAIST", value: 200 }] })
    input.profile = { ...input.profile, unitSystem: "IMPERIAL", height: 70 }

    await expect(completeOnboardingUseCase.execute(input)).rejects.toBeInstanceOf(MeasurementValueOutOfRangeError)

    expect(userRepository.completeOnboarding).not.toHaveBeenCalled()
  })

  it("Deve registrar o log de medidas vazio quando a etapa opcional é pulada", async () => {
    await completeOnboardingUseCase.execute(makeInput({ measurements: undefined }))

    expect(userRepository.completeOnboarding).toHaveBeenCalledWith(expect.objectContaining({ measurements: [] }))
  })

  it("Deve lançar UserNotFoundError quando o usuário não existe", async () => {
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(null)

    await expect(completeOnboardingUseCase.execute(makeInput())).rejects.toBeInstanceOf(UserNotFoundError)

    expect(userRepository.completeOnboarding).not.toHaveBeenCalled()
  })

  it("Deve lançar OnboardingAlreadyCompletedError quando o onboarding já foi concluído", async () => {
    jest.spyOn(userRepository, "findOneById").mockResolvedValue({ ...mockedUser, hasCompletedOnboarding: true })

    await expect(completeOnboardingUseCase.execute(makeInput())).rejects.toBeInstanceOf(OnboardingAlreadyCompletedError)

    expect(userRepository.completeOnboarding).not.toHaveBeenCalled()
  })

  it("Deve validar os dias disponíveis da workout preference antes de persistir", async () => {
    const input = makeInput()
    input.workoutPreference.availableDaysPerWeek = 8

    await expect(completeOnboardingUseCase.execute(input)).rejects.toBeInstanceOf(InconsistentAvailableDaysPerWeekError)

    expect(userRepository.completeOnboarding).not.toHaveBeenCalled()
  })

  it("Deve rejeitar pontos de medida duplicados", async () => {
    const input = makeInput({
      measurements: [
        { site: "CHEST", value: 104 },
        { site: "CHEST", value: 105 },
      ],
    })

    await expect(completeOnboardingUseCase.execute(input)).rejects.toBeInstanceOf(DuplicatedMeasuredMuscleError)

    expect(userRepository.completeOnboarding).not.toHaveBeenCalled()
  })
})
