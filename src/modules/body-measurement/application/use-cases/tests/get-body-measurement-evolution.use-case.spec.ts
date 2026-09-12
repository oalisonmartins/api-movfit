import { GetBodyMeasurementEvolutionUseCase } from "../get-body-measurement-evolution.use-case"

const makeEntry = (id: string, muscle: string, valueInCm: number, bodyMeasurementLogId: string) => ({
  id,
  muscle,
  valueInCm,
  userId: "user-1",
  bodyMeasurementLogId,
  createdAt: new Date("2026-01-16T15:45:00.000Z"),
  updatedAt: new Date("2026-01-16T15:45:00.000Z"),
})

describe("GetBodyMeasurementEvolutionUseCase", () => {
  it("groups the measurement history by muscle with the evolution summary of each one", async () => {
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
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new GetBodyMeasurementEvolutionUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    const from = new Date("2026-01-01T00:00:00.000Z")
    const to = new Date("2026-02-01T00:00:00.000Z")

    const result = await useCase.execute({ muscles: ["BICEPS", "QUADRICEPS"], from, to })

    expect(bodyMeasurementLogRepository.findManyByUserId).toHaveBeenCalledWith({
      userId: "user-1",
      muscles: ["BICEPS", "QUADRICEPS"],
      range: { from, to },
    })
    expect(result.bodyMeasurementEvolution.totalMuscles).toBe(2)
    expect(result.bodyMeasurementEvolution.muscles).toEqual([
      {
        muscle: "BICEPS",
        totalMeasurements: 2,
        summary: {
          initialValueInCm: 35,
          currentValueInCm: 36.2,
          differenceInCm: 1.2,
          differenceInPercentage: 3.43,
        },
        history: [
          { id: "entry-1", date: new Date("2026-01-01T00:00:00.000Z"), valueInCm: 35 },
          { id: "entry-3", date: new Date("2026-02-01T00:00:00.000Z"), valueInCm: 36.2 },
        ],
      },
      {
        muscle: "QUADRICEPS",
        totalMeasurements: 1,
        summary: {
          initialValueInCm: 58.5,
          currentValueInCm: 58.5,
          differenceInCm: 0,
          differenceInPercentage: 0,
        },
        history: [{ id: "entry-2", date: new Date("2026-01-01T00:00:00.000Z"), valueInCm: 58.5 }],
      },
    ])
  })

  it("returns an empty evolution when the user has no measurements", async () => {
    const bodyMeasurementLogRepository = { findManyByUserId: jest.fn().mockResolvedValue([]) }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new GetBodyMeasurementEvolutionUseCase(bodyMeasurementLogRepository as any, requestContext as any)

    const result = await useCase.execute({})

    expect(bodyMeasurementLogRepository.findManyByUserId).toHaveBeenCalledWith({
      userId: "user-1",
      muscles: undefined,
      range: { from: undefined, to: undefined },
    })
    expect(result.bodyMeasurementEvolution).toEqual({ totalMuscles: 0, muscles: [] })
  })
})
