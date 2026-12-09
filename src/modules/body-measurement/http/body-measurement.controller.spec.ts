import { BODY_MEASUREMENT_SITES } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type { CreateBodyMeasurementLogUseCase } from "../application/use-cases/create-body-measurement-log.use-case"
import type { GetBodyMeasurementsEvolutionUseCase } from "../application/use-cases/get-body-measurements-evolution.use-case"
import type { GetLatestBodyMeasurementLogUseCase } from "../application/use-cases/get-latest-body-measurement-log.use-case"
import type { GetSuggestedMeasurementMusclesUseCase } from "../application/use-cases/get-suggested-measurement-muscles.use-case"
import { BodyMeasurementController } from "./body-measurement.controller"

const stamp = new Date("2026-01-16T15:45:00.000Z")

const makeLog = (site: string, valueInCm: number) => ({
  id: "body-measurement-log-1",
  userId: "user-1",
  date: new Date("2026-01-16T00:00:00.000Z"),
  bodyMeasurementEntries: [
    {
      id: "body-measurement-entry-1",
      site,
      valueInCm,
      userId: "user-1",
      bodyMeasurementLogId: "body-measurement-log-1",
      createdAt: stamp,
      updatedAt: stamp,
    },
  ],
  createdAt: stamp,
  updatedAt: stamp,
})

const useCase = <T>(output: unknown) => ({ execute: jest.fn().mockResolvedValue(output) }) as unknown as T

const makeSut = (outputs: { create?: unknown; latest?: unknown; suggested?: unknown; evolution?: unknown }) =>
  new BodyMeasurementController(
    useCase<CreateBodyMeasurementLogUseCase>(outputs.create),
    useCase<GetLatestBodyMeasurementLogUseCase>(outputs.latest),
    useCase<GetSuggestedMeasurementMusclesUseCase>(outputs.suggested),
    useCase<GetBodyMeasurementsEvolutionUseCase>(outputs.evolution),
  )

describe("BodyMeasurementController", () => {
  it("presents the created log in the unit system of the user", async () => {
    const sut = makeSut({ create: { bodyMeasurementLog: makeLog("CHEST", 104.5), unitSystem: "METRIC" } })

    const result = await sut.createBodyMeasurementLog({ measurements: [{ site: "CHEST", value: 104.5 }] })

    expect(result.bodyMeasurementLog.measurements).toEqual([
      { id: "body-measurement-entry-1", site: "CHEST", value: 104.5 },
    ])
  })

  it("presents measurements back in inches for imperial users", async () => {
    const sut = makeSut({ create: { bodyMeasurementLog: makeLog("WAIST", 81.28), unitSystem: "IMPERIAL" } })

    const result = await sut.createBodyMeasurementLog({ measurements: [{ site: "WAIST", value: 32 }] })

    expect(result.bodyMeasurementLog.unitSystem).toBe("IMPERIAL")
    expect(result.bodyMeasurementLog.measurements).toEqual([
      { id: "body-measurement-entry-1", site: "WAIST", value: 32 },
    ])
  })

  it("presents the latest log of the authenticated user", async () => {
    const sut = makeSut({ latest: { bodyMeasurementLog: makeLog("QUADRICEPS", 60), unitSystem: "METRIC" } })

    const result = await sut.getLatestBodyMeasurementLog()

    expect(result.bodyMeasurementLog.measurements).toEqual([
      { id: "body-measurement-entry-1", site: "QUADRICEPS", value: 60 },
    ])
  })

  it("suggests the emphasized muscles and lists the available sites", async () => {
    const sut = makeSut({ suggested: { emphasizedMuscles: ["CHEST", "BICEPS"] } })

    const result = await sut.getSuggestedMeasurementMuscles()

    expect(result.suggestedMuscles).toEqual(["CHEST", "BICEPS"])
    expect(result.availableSites).toEqual([...BODY_MEASUREMENT_SITES])
  })

  it("presents the measurement history by site with the evolution summary of each one", async () => {
    const sut = makeSut({
      evolution: {
        unitSystem: "METRIC",
        siteEvolutions: [
          {
            site: "BICEPS",
            summary: { initialValue: 35, currentValue: 36.2, difference: 1.2, differenceInPercentage: 3.43 },
            history: [
              { id: "entry-1", date: new Date("2026-01-01T00:00:00.000Z"), valueInCm: 35 },
              { id: "entry-3", date: new Date("2026-02-01T00:00:00.000Z"), valueInCm: 36.2 },
            ],
          },
          {
            site: "QUADRICEPS",
            summary: { initialValue: 58.5, currentValue: 58.5, difference: 0, differenceInPercentage: 0 },
            history: [{ id: "entry-2", date: new Date("2026-01-01T00:00:00.000Z"), valueInCm: 58.5 }],
          },
        ],
      },
    })

    const result = await sut.getBodyMeasurementsEvolution({})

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

  it("presents an empty evolution when the user has no measurements", async () => {
    const sut = makeSut({ evolution: { unitSystem: "METRIC", siteEvolutions: [] } })

    const result = await sut.getBodyMeasurementsEvolution({})

    expect(result.bodyMeasurementEvolution).toEqual({ unitSystem: "METRIC", totalSites: 0, sites: [] })
  })
})
