import { GetBodyMeasurementsEvolutionUseCase } from "./get-body-measurements-evolution.use-case"

const makeEntry = (id: string, site: string, valueInCm: number, bodyMeasurementLogId: string) => ({
  id,
  site,
  valueInCm,
  userId: "user-1",
  bodyMeasurementLogId,
  createdAt: new Date("2026-01-16T15:45:00.000Z"),
  updatedAt: new Date("2026-01-16T15:45:00.000Z"),
})

describe("GetBodyMeasurementsEvolutionUseCase", () => {
  it("groups the measurement history by site with the evolution summary of each one", async () => {
    const bodyMeasurementLogRepository = {
      findManyByUserId: jest.fn().mockResolvedValue([
        {
          id: "body-measurement-log-1",
          userId: "user-1",
          date: new Date("2026-01-01T00:00:00.000Z"),
          bodyMeasurementEntries: [
            makeEntry("entry-1", "BICEPS", 35, "body-measurement-log-1"),
            makeEntry("entry-2", "QUADRICEPS", 58.5, "body-measurement-log-1"),
          ],
          createdAt: new Date("2026-01-01T15:45:00.000Z"),
          updatedAt: new Date("2026-01-01T15:45:00.000Z"),
        },
        {
          id: "body-measurement-log-2",
          userId: "user-1",
          date: new Date("2026-02-01T00:00:00.000Z"),
          bodyMeasurementEntries: [makeEntry("entry-3", "BICEPS", 36.2, "body-measurement-log-2")],
          createdAt: new Date("2026-02-01T15:45:00.000Z"),
          updatedAt: new Date("2026-02-01T15:45:00.000Z"),
        },
      ]),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1"), getUnitSystem: () => "METRIC" }
    const useCase = new GetBodyMeasurementsEvolutionUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    const from = new Date("2026-01-01T00:00:00.000Z")
    const to = new Date("2026-02-01T00:00:00.000Z")

    const result = await useCase.execute({ sites: ["BICEPS", "QUADRICEPS"], from, to })

    expect(bodyMeasurementLogRepository.findManyByUserId).toHaveBeenCalledWith({
      userId: "user-1",
      sites: ["BICEPS", "QUADRICEPS"],
      range: { from, to },
    })
    expect(result.bodyMeasurementEvolution.totalSites).toBe(2)
    expect(result.bodyMeasurementEvolution.sites).toEqual([
      {
        site: "BICEPS",
        totalMeasurements: 2,
        summary: {
          initialValue: 35,
          currentValue: 36.2,
          difference: 1.2,
          differenceInPercentage: 3.43,
        },
        history: [
          { id: "entry-1", date: new Date("2026-01-01T00:00:00.000Z"), value: 35 },
          { id: "entry-3", date: new Date("2026-02-01T00:00:00.000Z"), value: 36.2 },
        ],
      },
      {
        site: "QUADRICEPS",
        totalMeasurements: 1,
        summary: {
          initialValue: 58.5,
          currentValue: 58.5,
          difference: 0,
          differenceInPercentage: 0,
        },
        history: [{ id: "entry-2", date: new Date("2026-01-01T00:00:00.000Z"), value: 58.5 }],
      },
    ])
  })

  it("returns an empty evolution when the user has no measurements", async () => {
    const bodyMeasurementLogRepository = { findManyByUserId: jest.fn().mockResolvedValue([]) }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1"), getUnitSystem: () => "METRIC" }
    const useCase = new GetBodyMeasurementsEvolutionUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    const result = await useCase.execute({})

    expect(bodyMeasurementLogRepository.findManyByUserId).toHaveBeenCalledWith({
      userId: "user-1",
      sites: undefined,
      range: { from: undefined, to: undefined },
    })
    expect(result.bodyMeasurementEvolution).toEqual({ unitSystem: "METRIC", totalSites: 0, sites: [] })
  })
})
