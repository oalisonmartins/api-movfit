import { Test } from "@nestjs/testing"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WeightLogRepository } from "src/modules/weight-log/domain/repositories/weight-log.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { UpdateProfileUseCase } from "../update-profile.use-case"

const USER_ID = "user-1"

const makeProfile = () => ({
  id: "profile-1",
  userId: USER_ID,
  goal: "LOSE_FAT",
  activityLevel: "MODERATELY_ACTIVE",
  biologicalSex: "MALE",
  unitSystem: "METRIC",
  birthDate: new Date("1995-05-10T00:00:00.000Z"),
  heightInCm: 178,
  currentWeightInKg: 80,
  targetWeightInKg: 74,
  timezone: "America/Sao_Paulo",
  language: "pt",
  locale: "pt-BR",
  createdAt: new Date(),
  updatedAt: new Date(),
})

const makeSut = async () => {
  const profileRepository = { update: jest.fn().mockResolvedValue(makeProfile()) }
  const weightLogRepository = { create: jest.fn() }
  const transaction = { run: jest.fn(callback => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      UpdateProfileUseCase,
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: WeightLogRepository, useValue: weightLogRepository },
      { provide: TransactionRunner, useValue: transaction },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(UpdateProfileUseCase), profileRepository, weightLogRepository, transaction }
}

describe("UpdateProfileUseCase", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("records today's weight log, in the profile timezone, when the current weight changes", async () => {
    jest.useFakeTimers({ now: new Date("2026-01-17T01:30:00.000Z") }) // 16/01 22:30 em São Paulo
    const { sut, weightLogRepository, transaction } = await makeSut()

    await sut.execute({ currentWeightInKg: 80 })

    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(weightLogRepository.create).toHaveBeenCalledWith({
      userId: USER_ID,
      weightInKg: 80,
      date: new Date("2026-01-16T00:00:00.000Z"),
    })
  })

  it("does not touch the weight history when the weight is not informed", async () => {
    const { sut, weightLogRepository } = await makeSut()

    await sut.execute({ heightInCm: 180 })

    expect(weightLogRepository.create).not.toHaveBeenCalled()
  })
})
