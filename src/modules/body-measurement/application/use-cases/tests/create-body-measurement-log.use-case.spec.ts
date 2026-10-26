import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import type { BodyMeasurementLog } from "../../../domain/entities/body-measurement-log.entity"
import { BodyMeasurementLogRepository } from "../../../domain/repositories/body-measurement-log.repository"
import { DuplicatedMeasuredMuscleError } from "../../errors/duplicated-measured-muscle.error"
import { CreateBodyMeasurementLogUseCase } from "../create-body-measurement-log.use-case"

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

const makeSut = async () => {
  const bodyMeasurementLogRepository = { upsert: jest.fn().mockResolvedValue(makeBodyMeasurementLog()) }
  const transaction = { run: jest.fn(callback => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      CreateBodyMeasurementLogUseCase,
      { provide: BodyMeasurementLogRepository, useValue: bodyMeasurementLogRepository },
      { provide: TransactionRunner, useValue: transaction },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => USER_ID, getTimezone: () => TIMEZONE },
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
      measurements: [{ site: "CHEST", valueInCm: 104.5 }],
    })

    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(bodyMeasurementLogRepository.upsert).toHaveBeenCalledWith({
      userId: USER_ID,
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [{ site: "CHEST", valueInCm: 104.5 }],
    })
    expect(result.bodyMeasurementLog.measurements).toEqual([
      { id: "body-measurement-entry-1", site: "CHEST", valueInCm: 104.5 },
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
          { site: "CHEST", valueInCm: 104.5 },
          { site: "CHEST", valueInCm: 105 },
        ],
      }),
    ).rejects.toBeInstanceOf(DuplicatedMeasuredMuscleError)

    expect(bodyMeasurementLogRepository.upsert).not.toHaveBeenCalled()
  })
})
