import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { CreateWeightLogUseCase } from "../application/use-cases/create-weight-log.use-case"
import { GetWeightEvolutionUseCase } from "../application/use-cases/get-weight-evolution.use-case"
import { WeightLogController } from "./weight-log.controller"

const makeSut = (createOutput: unknown, evolutionOutput: unknown) =>
  new WeightLogController(
    { execute: jest.fn().mockResolvedValue(createOutput) } as unknown as CreateWeightLogUseCase,
    { execute: jest.fn().mockResolvedValue(evolutionOutput) } as unknown as GetWeightEvolutionUseCase,
  )

describe("WeightLogController", () => {
  it.each([
    ["create", RequestMethod.POST, "weight-logs"],
    ["getWeightEvolution", RequestMethod.GET, "weight-logs/me/evolution"],
  ] as const)("routes %s to %s %s", (handler, method, path) => {
    const route = WeightLogController.prototype[handler]

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(method)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe(path)
  })

  it("presents the created weight log in pounds for imperial users", async () => {
    const sut = makeSut(
      {
        weightLog: {
          id: "weight-log-1",
          userId: "user-1",
          weightInKg: 81.6466266,
          date: new Date("2026-01-16T00:00:00.000Z"),
        },
        unitSystem: "IMPERIAL",
      },
      null,
    )

    const result = await sut.create({ weight: 180, date: new Date("2026-01-16T00:00:00.000Z") })

    expect(result.weightLog.weight).toBe(180)
  })

  it("presents the weight history with the evolution summary", async () => {
    const sut = makeSut(null, {
      weightLogs: [
        { id: "weight-log-1", userId: "user-1", weightInKg: 82.4, date: new Date("2026-01-01T00:00:00.000Z") },
        { id: "weight-log-2", userId: "user-1", weightInKg: 81, date: new Date("2026-01-15T00:00:00.000Z") },
        { id: "weight-log-3", userId: "user-1", weightInKg: 80.1, date: new Date("2026-02-01T00:00:00.000Z") },
      ],
      summary: { initialValue: 82.4, currentValue: 80.1, difference: -2.3, differenceInPercentage: -2.79 },
      unitSystem: "METRIC",
    })

    const result = await sut.getWeightEvolution({})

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

  it("presents an empty history without summary when the user has no weight logs", async () => {
    const sut = makeSut(null, { weightLogs: [], summary: null, unitSystem: "METRIC" })

    const result = await sut.getWeightEvolution({})

    expect(result.weightEvolution).toEqual({ unitSystem: "METRIC", totalLogs: 0, summary: null, history: [] })
  })

  it("presents the evolution in pounds for imperial users", async () => {
    const sut = makeSut(null, {
      weightLogs: [
        { id: "weight-log-1", userId: "user-1", weightInKg: 100, date: new Date("2026-01-01T00:00:00.000Z") },
        { id: "weight-log-2", userId: "user-1", weightInKg: 90, date: new Date("2026-02-01T00:00:00.000Z") },
      ],
      summary: { initialValue: 100, currentValue: 90, difference: -10, differenceInPercentage: -10 },
      unitSystem: "IMPERIAL",
    })

    const result = await sut.getWeightEvolution({})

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
