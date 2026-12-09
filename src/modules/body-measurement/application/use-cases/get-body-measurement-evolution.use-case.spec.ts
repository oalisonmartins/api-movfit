import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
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

    expect(bodyMeasurementLogRepository.findManyByUserId).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-1", sites: undefined }),
    )
    expect(result.bodyMeasurementEvolution).toEqual({ unitSystem: "METRIC", totalSites: 0, sites: [] })
  })
})

describe("GetBodyMeasurementsEvolutionUseCase range", () => {
  const makeBoundedSut = async () => {
    const repository = { findManyByUserId: jest.fn().mockResolvedValue([]) }
    const module = await Test.createTestingModule({
      providers: [
        GetBodyMeasurementsEvolutionUseCase,
        { provide: BodyMeasurementLogRepository, useValue: repository },
        { provide: RequestContextService, useValue: { getUserId: () => "user-1", getUnitSystem: () => "METRIC" } },
      ],
    }).compile()

    return { sut: module.get(GetBodyMeasurementsEvolutionUseCase), repository }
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
