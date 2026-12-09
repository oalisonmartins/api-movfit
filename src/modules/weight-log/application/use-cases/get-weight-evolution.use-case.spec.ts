import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"
import { GetWeightEvolutionUseCase } from "./get-weight-evolution.use-case"

describe("GetWeightEvolutionUseCase", () => {
  it("returns the weight history with the evolution summary of the authenticated user", async () => {
    const weightLogRepository = {
      findManyByUserId: jest.fn().mockResolvedValue([
        { id: "weight-log-1", userId: "user-1", weightInKg: 82.4, date: new Date("2026-01-01T00:00:00.000Z") },
        { id: "weight-log-2", userId: "user-1", weightInKg: 81, date: new Date("2026-01-15T00:00:00.000Z") },
        { id: "weight-log-3", userId: "user-1", weightInKg: 80.1, date: new Date("2026-02-01T00:00:00.000Z") },
      ]),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1"), getUnitSystem: () => "METRIC" }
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
      initialWeight: 82.4,
      currentWeight: 80.1,
      difference: -2.3,
      differenceInPercentage: -2.79,
    })
    expect(result.weightEvolution.history).toEqual([
      { id: "weight-log-1", date: new Date("2026-01-01T00:00:00.000Z"), weight: 82.4 },
      { id: "weight-log-2", date: new Date("2026-01-15T00:00:00.000Z"), weight: 81 },
      { id: "weight-log-3", date: new Date("2026-02-01T00:00:00.000Z"), weight: 80.1 },
    ])
  })

  it("returns an empty history without summary when the user has no weight logs", async () => {
    const weightLogRepository = { findManyByUserId: jest.fn().mockResolvedValue([]) }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1"), getUnitSystem: () => "METRIC" }
    const useCase = new GetWeightEvolutionUseCase(weightLogRepository as any, requestContext as any)

    const result = await useCase.execute({})

    expect(weightLogRepository.findManyByUserId).toHaveBeenCalledWith(expect.objectContaining({ userId: "user-1" }))
    expect(result.weightEvolution).toEqual({ unitSystem: "METRIC", totalLogs: 0, summary: null, history: [] })
  })

  it("presents the evolution in pounds for imperial users", async () => {
    const weightLogRepository = {
      findManyByUserId: jest.fn().mockResolvedValue([
        { id: "weight-log-1", userId: "user-1", weightInKg: 100, date: new Date("2026-01-01T00:00:00.000Z") },
        { id: "weight-log-2", userId: "user-1", weightInKg: 90, date: new Date("2026-02-01T00:00:00.000Z") },
      ]),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1"), getUnitSystem: () => "IMPERIAL" }
    const useCase = new GetWeightEvolutionUseCase(weightLogRepository as any, requestContext as any)

    const result = await useCase.execute({})

    expect(result.weightEvolution.unitSystem).toBe("IMPERIAL")
    expect(result.weightEvolution.summary).toEqual({
      initialWeight: 220.46,
      currentWeight: 198.42,
      difference: -22.05,
      differenceInPercentage: -10,
    })
    expect(result.weightEvolution.history.map(({ weight }) => weight)).toEqual([220.46, 198.42])
  })
})

describe("GetWeightEvolutionUseCase range", () => {
  const makeBoundedSut = async () => {
    const repository = { findManyByUserId: jest.fn().mockResolvedValue([]) }
    const module = await Test.createTestingModule({
      providers: [
        GetWeightEvolutionUseCase,
        { provide: WeightLogRepository, useValue: repository },
        { provide: RequestContextService, useValue: { getUserId: () => "user-1", getUnitSystem: () => "METRIC" } },
      ],
    }).compile()

    return { sut: module.get(GetWeightEvolutionUseCase), repository }
  }

  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date("2026-11-20T15:00:00.000Z"))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it.each([
    ["a range of 367 days", "2025-11-19", "2026-11-20"],
    ["an inverted range", "2026-11-20", "2026-11-10"],
    ["a start older than 366 days without an end", "2025-01-01", undefined],
  ])("rejects %s without querying", async (_label, from, to) => {
    const { sut, repository } = await makeBoundedSut()

    await expect(sut.execute({ from: new Date(from), to: to ? new Date(to) : undefined })).rejects.toMatchObject({
      code: "INVALID_DATE_RANGE",
    })
    expect(repository.findManyByUserId).not.toHaveBeenCalled()
  })

  it("limits an unbounded request to the last 366 days ending today", async () => {
    const { sut, repository } = await makeBoundedSut()

    await sut.execute({})

    expect(repository.findManyByUserId).toHaveBeenCalledWith(
      expect.objectContaining({
        range: { from: new Date("2025-11-20T00:00:00.000Z"), to: new Date("2026-11-20T00:00:00.000Z") },
      }),
    )
  })

  it("accepts a range of 366 days", async () => {
    const { sut, repository } = await makeBoundedSut()

    await sut.execute({ from: new Date("2025-11-20"), to: new Date("2026-11-20") })

    expect(repository.findManyByUserId).toHaveBeenCalledTimes(1)
  })
})
