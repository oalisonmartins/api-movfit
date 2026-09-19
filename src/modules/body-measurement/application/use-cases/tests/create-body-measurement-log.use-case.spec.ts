import { DuplicatedMeasuredMuscleError } from "../../errors/duplicated-measured-muscle.error"
import { CreateBodyMeasurementLogUseCase } from "../create-body-measurement-log.use-case"

const makeBodyMeasurementLog = (overrides: Record<string, unknown> = {}) => ({
  id: "body-measurement-log-1",
  userId: "user-1",
  date: new Date("2026-01-16T00:00:00.000Z"),
  bodyMeasurementEntries: [],
  createdAt: new Date("2026-01-16T15:45:00.000Z"),
  updatedAt: new Date("2026-01-16T15:45:00.000Z"),
  ...overrides,
})

describe("CreateBodyMeasurementLogUseCase", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("creates a body measurement log with the reported muscle measurements", async () => {
    const bodyMeasurementLogRepository = {
      upsert: jest.fn().mockResolvedValue(
        makeBodyMeasurementLog({
          bodyMeasurementEntries: [
            {
              id: "body-measurement-entry-1",
              muscle: "CHEST",
              valueInCm: 104.5,
              userId: "user-1",
              bodyMeasurementLogId: "body-measurement-log-1",
              createdAt: new Date("2026-01-16T15:45:00.000Z"),
              updatedAt: new Date("2026-01-16T15:45:00.000Z"),
            },
          ],
        }),
      ),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new CreateBodyMeasurementLogUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    const result = await useCase.execute({
      date: new Date("2026-01-16T15:45:00.000Z"),
      measurements: [{ muscle: "CHEST", valueInCm: 104.5 }],
    })

    expect(bodyMeasurementLogRepository.upsert).toHaveBeenCalledWith({
      userId: "user-1",
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [{ muscle: "CHEST", valueInCm: 104.5 }],
    })
    expect(result.bodyMeasurementLog.totalMeasurements).toBe(1)
    expect(result.bodyMeasurementLog.measurements).toEqual([
      { id: "body-measurement-entry-1", muscle: "CHEST", valueInCm: 104.5 },
    ])
  })

  it("creates an empty log using the current UTC day when the user skips the measurements", async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date("2026-01-16T15:45:00.000Z"))

    const bodyMeasurementLogRepository = {
      upsert: jest.fn().mockResolvedValue(makeBodyMeasurementLog()),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new CreateBodyMeasurementLogUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    const result = await useCase.execute({})

    expect(bodyMeasurementLogRepository.upsert).toHaveBeenCalledWith({
      userId: "user-1",
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [],
    })
    expect(result.bodyMeasurementLog.totalMeasurements).toBe(0)
  })

  it("throws when the same muscle is measured more than once", async () => {
    const bodyMeasurementLogRepository = {
      upsert: jest.fn(),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new CreateBodyMeasurementLogUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    await expect(
      useCase.execute({
        measurements: [
          { muscle: "CHEST", valueInCm: 104.5 },
          { muscle: "CHEST", valueInCm: 105 },
        ],
      }),
    ).rejects.toBeInstanceOf(DuplicatedMeasuredMuscleError)

    expect(bodyMeasurementLogRepository.upsert).not.toHaveBeenCalled()
  })

  it("updates the existing log for the same date instead of creating a duplicate", async () => {
    const bodyMeasurementLogRepository = {
      upsert: jest.fn().mockResolvedValue(
        makeBodyMeasurementLog({
          bodyMeasurementEntries: [
            {
              id: "body-measurement-entry-1",
              muscle: "BICEPS",
              valueInCm: 38,
              userId: "user-1",
              bodyMeasurementLogId: "body-measurement-log-1",
              createdAt: new Date("2026-01-16T15:45:00.000Z"),
              updatedAt: new Date("2026-01-16T15:45:00.000Z"),
            },
          ],
        }),
      ),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new CreateBodyMeasurementLogUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    const result = await useCase.execute({
      date: new Date("2026-01-16T15:45:00.000Z"),
      measurements: [{ muscle: "BICEPS", valueInCm: 38 }],
    })

    expect(bodyMeasurementLogRepository.upsert).toHaveBeenCalledWith({
      userId: "user-1",
      date: new Date("2026-01-16T00:00:00.000Z"),
      measurements: [{ muscle: "BICEPS", valueInCm: 38 }],
    })
    expect(result.bodyMeasurementLog.totalMeasurements).toBe(1)
  })
})
