import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
import { DuplicatedMeasuredMuscleError } from "../errors/duplicated-measured-muscle.error"
import { LogDateInFutureError } from "../errors/log-date-in-future.error"
import { MeasurementValueOutOfRangeError } from "../errors/measurement-value-out-of-range.error"
import { CreateBodyMeasurementLogUseCase } from "./create-body-measurement-log.use-case"

const USER_ID = "user-1"
const TIMEZONE = "America/Sao_Paulo"

const makeBodyMeasurementLog = (overrides: Partial<BodyMeasurementLog> = {}): BodyMeasurementLog => ({
  id: "body-measurement-log-1",
  userId: USER_ID,
  date: new Date("2026-01-16T00:00:00.000Z"),
  bodyMeasurementEntries: [],
  createdAt: new Date("2026-01-16T15:45:00.000Z"),
  updatedAt: new Date("2026-01-16T15:45:00.000Z"),
  ...overrides,
})

const makeSut = async (unitSystem: UnitSystem = "METRIC") => {
  const bodyMeasurementLogRepository = { upsert: jest.fn().mockResolvedValue(makeBodyMeasurementLog()) }
  const transaction = { run: jest.fn(callback => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      CreateBodyMeasurementLogUseCase,
      { provide: BodyMeasurementLogRepository, useValue: bodyMeasurementLogRepository },
      { provide: TransactionRunner, useValue: transaction },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => USER_ID, getTimezone: () => TIMEZONE, getUnitSystem: () => unitSystem },
      },
    ],
  }).compile()

  return { sut: module.get(CreateBodyMeasurementLogUseCase), bodyMeasurementLogRepository, transaction }
}

describe("CreateBodyMeasurementLogUseCase", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("upserts the log of the informed calendar day inside a transaction", async () => {
    const { sut, bodyMeasurementLogRepository, transaction } = await makeSut()
    bodyMeasurementLogRepository.upsert.mockResolvedValue(
      makeBodyMeasurementLog({
        bodyMeasurementEntries: [
          {
            id: "body-measurement-entry-1",
            site: "CHEST",
            valueInCm: 104.5,
            userId: USER_ID,
            bodyMeasurementLogId: "body-measurement-log-1",
            createdAt: new Date("2026-01-16T15:45:00.000Z"),
            updatedAt: new Date("2026-01-16T15:45:00.000Z"),
          },
        ],
      }),
    )

    const result = await sut.execute({
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [{ site: "CHEST", value: 104.5 }],
    })

    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(bodyMeasurementLogRepository.upsert).toHaveBeenCalledWith({
      userId: USER_ID,
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [{ site: "CHEST", valueInCm: 104.5 }],
    })
    expect(result.bodyMeasurementLog.measurements).toEqual([
      { id: "body-measurement-entry-1", site: "CHEST", value: 104.5 },
    ])
  })

  it("uses today in the user's timezone when no date is informed", async () => {
    jest.useFakeTimers({ now: new Date("2026-01-17T01:30:00.000Z") }) // 16/01 22:30 em São Paulo
    const { sut, bodyMeasurementLogRepository } = await makeSut()

    await sut.execute({})

    expect(bodyMeasurementLogRepository.upsert).toHaveBeenCalledWith({
      userId: USER_ID,
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [],
    })
  })

  it("throws when the same site is measured more than once", async () => {
    const { sut, bodyMeasurementLogRepository } = await makeSut()

    await expect(
      sut.execute({
        measurements: [
          { site: "CHEST", value: 104.5 },
          { site: "CHEST", value: 105 },
        ],
      }),
    ).rejects.toBeInstanceOf(DuplicatedMeasuredMuscleError)

    expect(bodyMeasurementLogRepository.upsert).not.toHaveBeenCalled()
  })

  it("converts measurements informed in inches to centimeters and presents them back in inches", async () => {
    const { sut, bodyMeasurementLogRepository } = await makeSut("IMPERIAL")
    bodyMeasurementLogRepository.upsert.mockResolvedValue(
      makeBodyMeasurementLog({
        bodyMeasurementEntries: [
          {
            id: "body-measurement-entry-1",
            site: "WAIST",
            valueInCm: 81.28,
            userId: USER_ID,
            bodyMeasurementLogId: "body-measurement-log-1",
            createdAt: new Date("2026-01-16T15:45:00.000Z"),
            updatedAt: new Date("2026-01-16T15:45:00.000Z"),
          },
        ],
      }),
    )

    const result = await sut.execute({
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [{ site: "WAIST", value: 32 }],
    })

    const [{ measurements }] = bodyMeasurementLogRepository.upsert.mock.calls[0]
    expect(measurements[0].valueInCm).toBeCloseTo(81.28, 10)
    expect(result.bodyMeasurementLog.unitSystem).toBe("IMPERIAL")
    expect(result.bodyMeasurementLog.measurements).toEqual([
      { id: "body-measurement-entry-1", site: "WAIST", value: 32 },
    ])
  })

  it("rejects measurements out of the valid range once converted to centimeters", async () => {
    const { sut, bodyMeasurementLogRepository } = await makeSut("IMPERIAL")

    await expect(sut.execute({ measurements: [{ site: "WAIST", value: 120 }] })).rejects.toBeInstanceOf(
      MeasurementValueOutOfRangeError,
    )

    expect(bodyMeasurementLogRepository.upsert).not.toHaveBeenCalled()
  })

  it("rejects a date after today in the user's timezone", async () => {
    jest.useFakeTimers({ now: new Date("2026-01-17T01:30:00.000Z") }) // 16/01 em São Paulo
    const { sut, bodyMeasurementLogRepository } = await makeSut()

    await expect(
      sut.execute({ date: new Date("2026-01-17T00:00:00.000Z"), measurements: [{ site: "CHEST", value: 104.5 }] }),
    ).rejects.toThrow(LogDateInFutureError)
    expect(bodyMeasurementLogRepository.upsert).not.toHaveBeenCalled()
  })
})
