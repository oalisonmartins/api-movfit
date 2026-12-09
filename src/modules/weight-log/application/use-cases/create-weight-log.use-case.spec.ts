import { Test } from "@nestjs/testing"
import { InvalidWeightError } from "src/modules/profile/application/errors/invalid-weight.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { WeightLog } from "../../domain/entities/weight-log.entity"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"
import { LogDateInFutureError } from "../errors/log-date-in-future.error"
import { CreateWeightLogUseCase } from "./create-weight-log.use-case"

const USER_ID = "user-1"
const TIMEZONE = "America/Sao_Paulo"

const makeWeightLog = (overrides: Partial<WeightLog> = {}): WeightLog => ({
  id: "weight-log-1",
  userId: USER_ID,
  weightInKg: 82.4,
  date: new Date("2026-01-16T00:00:00.000Z"),
  ...overrides,
})

const makeSut = async (unitSystem: UnitSystem = "METRIC") => {
  const weightLogRepository = { upsert: jest.fn().mockResolvedValue(makeWeightLog()) }
  const transaction = { run: jest.fn(callback => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      CreateWeightLogUseCase,
      { provide: WeightLogRepository, useValue: weightLogRepository },
      { provide: TransactionRunner, useValue: transaction },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => USER_ID, getTimezone: () => TIMEZONE, getUnitSystem: () => unitSystem },
      },
    ],
  }).compile()

  return { sut: module.get(CreateWeightLogUseCase), weightLogRepository, transaction }
}

describe("CreateWeightLogUseCase", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("records the informed calendar day inside a transaction", async () => {
    const { sut, weightLogRepository, transaction } = await makeSut()

    await sut.execute({ weight: 82.4, date: new Date("2026-01-16T00:00:00.000Z") })

    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(weightLogRepository.upsert).toHaveBeenCalledWith({
      userId: USER_ID,
      weightInKg: 82.4,
      date: new Date("2026-01-16T00:00:00.000Z"),
    })
  })

  it("uses today in the user's timezone when no date is informed", async () => {
    jest.useFakeTimers({ now: new Date("2026-01-17T01:30:00.000Z") })
    const { sut, weightLogRepository } = await makeSut()

    await sut.execute({ weight: 82.4 })

    expect(weightLogRepository.upsert).toHaveBeenCalledWith({
      userId: USER_ID,
      weightInKg: 82.4,
      date: new Date("2026-01-16T00:00:00.000Z"),
    })
  })

  it("converts a weight informed in pounds to kilograms and presents it back in pounds", async () => {
    const { sut, weightLogRepository } = await makeSut("IMPERIAL")
    weightLogRepository.upsert.mockImplementation(async ({ weightInKg }) => makeWeightLog({ weightInKg }))

    const result = await sut.execute({ weight: 180, date: new Date("2026-01-16T00:00:00.000Z") })

    expect(weightLogRepository.upsert.mock.calls[0][0].weightInKg).toBeCloseTo(81.6466266, 6)
    expect(result.weightLog.weight).toBe(180)
  })

  it("rejects a date after today in the user's timezone", async () => {
    jest.useFakeTimers({ now: new Date("2026-01-17T01:30:00.000Z") }) // 16/01 em São Paulo
    const { sut, weightLogRepository } = await makeSut()

    await expect(sut.execute({ weight: 82, date: new Date("2026-01-17T00:00:00.000Z") })).rejects.toThrow(
      LogDateInFutureError,
    )
    expect(weightLogRepository.upsert).not.toHaveBeenCalled()
  })

  it("rejects a weight outside 20-500 kg", async () => {
    const { sut, weightLogRepository } = await makeSut()

    await expect(sut.execute({ weight: 501 })).rejects.toThrow(InvalidWeightError)
    await expect(sut.execute({ weight: 19 })).rejects.toThrow(InvalidWeightError)
    expect(weightLogRepository.upsert).not.toHaveBeenCalled()
  })
})
