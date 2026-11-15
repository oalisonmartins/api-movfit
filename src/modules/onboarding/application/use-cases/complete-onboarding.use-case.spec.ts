import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { DuplicatedMeasuredMuscleError } from "src/modules/body-measurement/application/errors/duplicated-measured-muscle.error"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { InconsistentAvailableDaysPerWeekError } from "src/modules/workout/application/errors/inconsistent-available-days-per-week.error"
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
      currentWeightInKg: 78.4,
      heightInCm: 178,
      targetWeightInKg: 74,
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
    measurements: [{ site: "CHEST", valueInCm: 104.5 }],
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
      profile: input.profile,
      dietPreference: input.dietPreference,
      workoutPreference: input.workoutPreference,
      measurements: input.measurements,
    })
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
        { site: "CHEST", valueInCm: 104 },
        { site: "CHEST", valueInCm: 105 },
      ],
    })

    await expect(completeOnboardingUseCase.execute(input)).rejects.toBeInstanceOf(DuplicatedMeasuredMuscleError)

    expect(userRepository.completeOnboarding).not.toHaveBeenCalled()
  })
})
