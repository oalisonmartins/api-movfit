import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CompletedWorkoutSessionRepository } from "../../domain/repositories/completed-workout-session.repository"
import { InvalidWorkoutSessionsRangeError } from "../errors/invalid-workout-sessions-range.error"
import { GetWorkoutSessionsUseCase } from "./get-workout-sessions.use-case"

const makeSut = async () => {
  const completedWorkoutSessionRepository = { findManyByPeriod: jest.fn().mockResolvedValue([{ id: "session-1" }]) }

  const module = await Test.createTestingModule({
    providers: [
      GetWorkoutSessionsUseCase,
      { provide: CompletedWorkoutSessionRepository, useValue: completedWorkoutSessionRepository },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => "user-1", getTimezone: () => "America/Sao_Paulo" },
      },
    ],
  }).compile()

  return { sut: module.get(GetWorkoutSessionsUseCase), completedWorkoutSessionRepository }
}

describe("GetWorkoutSessionsUseCase", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("lists the sessions completed in the informed days of the user timezone", async () => {
    const { sut, completedWorkoutSessionRepository } = await makeSut()

    await expect(
      sut.execute({ from: new Date("2026-11-01T00:00:00.000Z"), to: new Date("2026-11-20T00:00:00.000Z") }),
    ).resolves.toEqual([{ id: "session-1" }])

    expect(completedWorkoutSessionRepository.findManyByPeriod).toHaveBeenCalledWith({
      userId: "user-1",
      from: new Date("2026-11-01T03:00:00.000Z"),
      to: new Date("2026-11-21T03:00:00.000Z"),
    })
  })

  it("defaults to the last 90 days until today", async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date("2026-11-20T15:00:00.000Z"))
    const { sut, completedWorkoutSessionRepository } = await makeSut()

    await sut.execute({})

    expect(completedWorkoutSessionRepository.findManyByPeriod).toHaveBeenCalledWith({
      userId: "user-1",
      from: new Date("2026-08-23T03:00:00.000Z"),
      to: new Date("2026-11-21T03:00:00.000Z"),
    })
  })

  it("rejects inverted or too long ranges", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute({ from: new Date("2026-11-20T00:00:00.000Z"), to: new Date("2026-11-01T00:00:00.000Z") }),
    ).rejects.toBeInstanceOf(InvalidWorkoutSessionsRangeError)
    await expect(
      sut.execute({ from: new Date("2025-01-01T00:00:00.000Z"), to: new Date("2026-11-01T00:00:00.000Z") }),
    ).rejects.toBeInstanceOf(InvalidWorkoutSessionsRangeError)
  })
})
