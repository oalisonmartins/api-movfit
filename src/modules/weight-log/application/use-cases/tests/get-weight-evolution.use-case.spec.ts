import { GetWeightEvolutionUseCase } from "../get-weight-evolution.use-case"

describe("GetWeightEvolutionUseCase", () => {
  it("returns the weight history with the evolution summary of the authenticated user", async () => {
    const weightLogRepository = {
      findManyByUserId: jest.fn().mockResolvedValue([
        { id: "weight-log-1", userId: "user-1", weightInKg: 82.4, date: new Date("2026-01-01T00:00:00.000Z") },
        { id: "weight-log-2", userId: "user-1", weightInKg: 81, date: new Date("2026-01-15T00:00:00.000Z") },
        { id: "weight-log-3", userId: "user-1", weightInKg: 80.1, date: new Date("2026-02-01T00:00:00.000Z") },
      ]),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new GetWeightEvolutionUseCase(weightLogRepository as any, requestContext as any)

    const from = new Date("2026-01-01T00:00:00.000Z")
    const to = new Date("2026-02-01T00:00:00.000Z")

    const result = await useCase.execute({ from, to })

    expect(weightLogRepository.findManyByUserId).toHaveBeenCalledWith({
      userId: "user-1",
      range: { from, to },
    })
    expect(result.weightEvolution.totalLogs).toBe(3)
    expect(result.weightEvolution.summary).toEqual({
      initialWeightInKg: 82.4,
      currentWeightInKg: 80.1,
      differenceInKg: -2.3,
      differenceInPercentage: -2.79,
    })
    expect(result.weightEvolution.history).toEqual([
      { id: "weight-log-1", date: new Date("2026-01-01T00:00:00.000Z"), weightInKg: 82.4 },
      { id: "weight-log-2", date: new Date("2026-01-15T00:00:00.000Z"), weightInKg: 81 },
      { id: "weight-log-3", date: new Date("2026-02-01T00:00:00.000Z"), weightInKg: 80.1 },
    ])
  })

  it("returns an empty history without summary when the user has no weight logs", async () => {
    const weightLogRepository = { findManyByUserId: jest.fn().mockResolvedValue([]) }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new GetWeightEvolutionUseCase(weightLogRepository as any, requestContext as any)

    const result = await useCase.execute({})

    expect(weightLogRepository.findManyByUserId).toHaveBeenCalledWith({
      userId: "user-1",
      range: { from: undefined, to: undefined },
    })
    expect(result.weightEvolution).toEqual({ totalLogs: 0, summary: null, history: [] })
  })
})
