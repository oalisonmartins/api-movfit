import { BodyMeasurementLogNotFoundError } from "../errors/body-measurement-log-not-found.error"
import { GetLatestBodyMeasurementLogUseCase } from "./get-latest-body-measurement-log.use-case"

describe("GetLatestBodyMeasurementLogUseCase", () => {
  it("returns the latest body measurement log of the authenticated user", async () => {
    const bodyMeasurementLogRepository = {
      findLatestByUserId: jest.fn().mockResolvedValue({
        id: "body-measurement-log-1",
        userId: "user-1",
        date: new Date("2026-01-16T00:00:00.000Z"),
        bodyMeasurementEntries: [
          {
            id: "body-measurement-entry-1",
            site: "QUADRICEPS",
            valueInCm: 60,
            userId: "user-1",
            bodyMeasurementLogId: "body-measurement-log-1",
            createdAt: new Date("2026-01-16T15:45:00.000Z"),
            updatedAt: new Date("2026-01-16T15:45:00.000Z"),
          },
        ],
        createdAt: new Date("2026-01-16T15:45:00.000Z"),
        updatedAt: new Date("2026-01-16T15:45:00.000Z"),
      }),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1"), getUnitSystem: () => "METRIC" }
    const useCase = new GetLatestBodyMeasurementLogUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    const result = await useCase.execute()

    expect(bodyMeasurementLogRepository.findLatestByUserId).toHaveBeenCalledWith({ userId: "user-1" })
    expect(result.bodyMeasurementLog.bodyMeasurementEntries.map(entry => entry.valueInCm)).toEqual([60])
    expect(result.unitSystem).toBe("METRIC")
  })

  it("throws when the user has no body measurement log", async () => {
    const bodyMeasurementLogRepository = { findLatestByUserId: jest.fn().mockResolvedValue(null) }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1"), getUnitSystem: () => "METRIC" }
    const useCase = new GetLatestBodyMeasurementLogUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    await expect(useCase.execute()).rejects.toBeInstanceOf(BodyMeasurementLogNotFoundError)
  })
})
