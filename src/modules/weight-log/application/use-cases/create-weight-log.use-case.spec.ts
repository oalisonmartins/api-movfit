import { Test } from "@nestjs/testing"
import type { WeightLog } from "generated/prisma/client"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"
import { CreateWeightLogUseCase } from "./create-weight-log.use-case"

const USER_ID = "user-1"
const TIMEZONE = "America/Sao_Paulo"

const makeWeightLog = (overrides: Partial<WeightLog> = {}): WeightLog => ({
  id: "weight-log-1",
  userId: USER_ID,
  weightInKg: 82.4,
  date: new Date("2026-01-16T00:00:00.000Z"),
  createdAt: new Date("2026-01-16T15:45:00.000Z"),
  updatedAt: new Date("2026-01-16T15:45:00.000Z"),
  ...overrides,
})

const makeSut = async (unitSystem: UnitSystem = "METRIC") => {
  const weightLogRepository = {
    create: jest.fn().mockResolvedValue(makeWeightLog()),
    findLatestByUserId: jest.fn().mockResolvedValue(makeWeightLog()),
  }
  const profileRepository = { update: jest.fn() }
  const transaction = { run: jest.fn(callback => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      CreateWeightLogUseCase,
      { provide: WeightLogRepository, useValue: weightLogRepository },
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: TransactionRunner, useValue: transaction },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => USER_ID, getTimezone: () => TIMEZONE, getUnitSystem: () => unitSystem },
      },
    ],
  }).compile()

  return { sut: module.get(CreateWeightLogUseCase), weightLogRepository, profileRepository, transaction }
}

describe("CreateWeightLogUseCase", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("records the informed calendar day and syncs the profile when it is the latest log", async () => {
    const { sut, weightLogRepository, profileRepository, transaction } = await makeSut()

    await sut.execute({ weight: 82.4, date: new Date("2026-01-16T00:00:00.000Z") })

    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(weightLogRepository.create).toHaveBeenCalledWith({
      userId: USER_ID,
      weightInKg: 82.4,
      date: new Date("2026-01-16T00:00:00.000Z"),
    })
    expect(profileRepository.update).toHaveBeenCalledWith(USER_ID, { currentWeightInKg: 82.4 })
  })

  it("does not sync the profile when a more recent log exists", async () => {
    const { sut, weightLogRepository, profileRepository } = await makeSut()
    weightLogRepository.create.mockResolvedValue(makeWeightLog({ date: new Date("2026-01-01T00:00:00.000Z") }))
    weightLogRepository.findLatestByUserId.mockResolvedValue(makeWeightLog({ id: "weight-log-2" }))

    await sut.execute({ weight: 83, date: new Date("2026-01-01T00:00:00.000Z") })

    expect(profileRepository.update).not.toHaveBeenCalled()
  })

  it("uses today in the user's timezone when no date is informed", async () => {
    jest.useFakeTimers({ now: new Date("2026-01-17T01:30:00.000Z") }) // 16/01 22:30 em São Paulo
    const { sut, weightLogRepository } = await makeSut()

    await sut.execute({ weight: 82.4 })

    expect(weightLogRepository.create).toHaveBeenCalledWith({
      userId: USER_ID,
      weightInKg: 82.4,
      date: new Date("2026-01-16T00:00:00.000Z"),
    })
  })

  it("converts a weight informed in pounds to kilograms and presents it back in pounds", async () => {
    const { sut, weightLogRepository } = await makeSut("IMPERIAL")
    weightLogRepository.create.mockImplementation(async ({ weightInKg }) => makeWeightLog({ weightInKg }))

    const result = await sut.execute({ weight: 180, date: new Date("2026-01-16T00:00:00.000Z") })

    expect(weightLogRepository.create.mock.calls[0][0].weightInKg).toBeCloseTo(81.6466266, 6)
    expect(result.weightLog.weight).toBe(180)
  })
})
