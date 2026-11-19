import { Test } from "@nestjs/testing"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WeightLogRepository } from "src/modules/weight-log/domain/repositories/weight-log.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { UpdateProfileUseCase } from "./update-profile.use-case"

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

const makeSut = async (unitSystem: UnitSystem = "METRIC") => {
  const profileRepository = { update: jest.fn().mockResolvedValue(makeProfile()) }
  const weightLogRepository = { create: jest.fn() }
  const transaction = { run: jest.fn(callback => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      UpdateProfileUseCase,
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: WeightLogRepository, useValue: weightLogRepository },
      { provide: TransactionRunner, useValue: transaction },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID, getUnitSystem: () => unitSystem } },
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

    await sut.execute({ currentWeight: 80 })

    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(weightLogRepository.create).toHaveBeenCalledWith({
      userId: USER_ID,
      weightInKg: 80,
      date: new Date("2026-01-16T00:00:00.000Z"),
    })
  })

  it("does not touch the weight history when the weight is not informed", async () => {
    const { sut, weightLogRepository } = await makeSut()

    await sut.execute({ height: 180 })

    expect(weightLogRepository.create).not.toHaveBeenCalled()
  })

  it("converts imperial measurements to the metric units persisted", async () => {
    const { sut, profileRepository, weightLogRepository } = await makeSut("IMPERIAL")

    await sut.execute({ height: 70, currentWeight: 180, targetWeight: 165 })

    const [, profileInput] = profileRepository.update.mock.calls[0]
    expect(profileInput.heightInCm).toBe(178)
    expect(profileInput.currentWeightInKg).toBeCloseTo(81.6466, 4)
    expect(profileInput.targetWeightInKg).toBeCloseTo(74.8427, 4)
    expect(weightLogRepository.create.mock.calls[0][0].weightInKg).toBeCloseTo(81.6466, 4)
  })

  it("interprets the values in the unit system sent in the same request", async () => {
    const { sut, profileRepository } = await makeSut("METRIC")

    await sut.execute({ unitSystem: "IMPERIAL", currentWeight: 180 })

    const [, profileInput] = profileRepository.update.mock.calls[0]
    expect(profileInput.unitSystem).toBe("IMPERIAL")
    expect(profileInput.currentWeightInKg).toBeCloseTo(81.6466, 4)
  })

  it("presents the profile in the unit system of the profile", async () => {
    const { sut, profileRepository } = await makeSut("IMPERIAL")
    profileRepository.update.mockResolvedValue({
      ...makeProfile(),
      unitSystem: "IMPERIAL",
      heightInCm: 178,
      currentWeightInKg: 81.6466266,
      targetWeightInKg: null,
    })

    const { profile } = await sut.execute({ goal: "MAINTENANCE" })

    expect(profile).toMatchObject({ unitSystem: "IMPERIAL", height: 70, currentWeight: 180, targetWeight: null })
  })
})
