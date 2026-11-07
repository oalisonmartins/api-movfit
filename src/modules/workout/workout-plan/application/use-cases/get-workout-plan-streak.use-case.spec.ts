import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutDayRepository } from "../../domain/repositories/workout-day.repository"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutSessionRepository } from "../../domain/repositories/workout-session.repository"
import { InvalidWorkoutStreakPeriodError } from "../errors/invalid-workout-streak-period.error"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import { WorkoutStreakPeriodTooLongError } from "../errors/workout-streak-period-too-long.error"
import { GetWorkoutPlanStreakUseCase } from "./get-workout-plan-streak.use-case"

const USER_ID = "user-1"
const WORKOUT_PLAN_ID = "workout-plan-1"
const TODAY = new Date("2026-01-08T15:00:00.000Z")

const WORKOUT_DAYS = [
  { weekDay: "MONDAY", isRest: false },
  { weekDay: "TUESDAY", isRest: true },
  { weekDay: "WEDNESDAY", isRest: false },
  { weekDay: "THURSDAY", isRest: false },
]

const makeSut = async () => {
  const workoutPlanRepository = {
    findOneById: jest.fn().mockResolvedValue({
      id: WORKOUT_PLAN_ID,
      userId: USER_ID,
      createdAt: new Date("2025-12-01T12:00:00.000Z"),
    }),
  }
  const workoutDayRepository = { findManyByWorkoutPlanId: jest.fn().mockResolvedValue(WORKOUT_DAYS) }
  const workoutSessionRepository = {
    findManyCompletedByPeriod: jest
      .fn()
      .mockResolvedValue([
        { completedAt: new Date("2026-01-05T10:00:00.000Z") },
        { completedAt: new Date("2026-01-07T10:00:00.000Z") },
      ]),
  }

  const module = await Test.createTestingModule({
    providers: [
      GetWorkoutPlanStreakUseCase,
      { provide: WorkoutPlanRepository, useValue: workoutPlanRepository },
      { provide: WorkoutDayRepository, useValue: workoutDayRepository },
      { provide: WorkoutSessionRepository, useValue: workoutSessionRepository },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => USER_ID, getTimezone: () => "UTC" },
      },
    ],
  }).compile()

  return { sut: module.get(GetWorkoutPlanStreakUseCase), workoutPlanRepository, workoutSessionRepository }
}

describe("GetWorkoutPlanStreakUseCase", () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(TODAY)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("defaults to the last 7 days ending today", async () => {
    const { sut, workoutSessionRepository } = await makeSut()

    const streak = await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })

    expect(streak.from).toEqual(new Date("2026-01-02T00:00:00.000Z"))
    expect(streak.to).toEqual(new Date("2026-01-08T00:00:00.000Z"))
    expect(streak.days).toHaveLength(7)
    expect(workoutSessionRepository.findManyCompletedByPeriod).toHaveBeenCalledWith({
      userId: USER_ID,
      workoutPlanId: WORKOUT_PLAN_ID,
      from: new Date("2026-01-02T00:00:00.000Z"),
      to: new Date("2026-01-09T00:00:00.000Z"),
    })
  })

  it("computes streak and consistency over a custom period", async () => {
    const { sut } = await makeSut()

    const streak = await sut.execute({
      workoutPlanId: WORKOUT_PLAN_ID,
      from: new Date("2026-01-05"),
      to: new Date("2026-01-08"),
    })

    expect(streak.days.map(({ status }) => status)).toEqual(["COMPLETED", "REST", "COMPLETED", "PENDING"])
    expect(streak).toMatchObject({
      currentStreakInDays: 2,
      bestStreakInDays: 2,
      completedDaysCount: 2,
      missedDaysCount: 0,
      consistencyPercentage: 100,
    })
  })

  it("does not evaluate days before the plan was created", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    workoutPlanRepository.findOneById.mockResolvedValueOnce({
      id: WORKOUT_PLAN_ID,
      userId: USER_ID,
      createdAt: new Date("2026-01-07T09:00:00.000Z"),
    })

    const streak = await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })

    expect(streak.days.map(({ date }) => date)).toEqual([
      new Date("2026-01-07T00:00:00.000Z"),
      new Date("2026-01-08T00:00:00.000Z"),
    ])
  })

  it("returns an empty streak when the period is entirely before the plan creation", async () => {
    const { sut, workoutSessionRepository } = await makeSut()

    const streak = await sut.execute({
      workoutPlanId: WORKOUT_PLAN_ID,
      from: new Date("2025-11-01"),
      to: new Date("2025-11-10"),
    })

    expect(streak.days).toEqual([])
    expect(streak.consistencyPercentage).toBeNull()
    expect(workoutSessionRepository.findManyCompletedByPeriod).not.toHaveBeenCalled()
  })

  it("throws when the plan does not exist or belongs to another user", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    workoutPlanRepository.findOneById.mockResolvedValueOnce(null)

    await expect(sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })).rejects.toThrow(WorkoutPlanNotFoundError)
  })

  it("throws when the start date is after the end date", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, from: new Date("2026-01-08"), to: new Date("2026-01-01") }),
    ).rejects.toThrow(InvalidWorkoutStreakPeriodError)
  })

  it("throws when the period exceeds the maximum", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, from: new Date("2024-01-01"), to: new Date("2026-01-01") }),
    ).rejects.toThrow(WorkoutStreakPeriodTooLongError)
  })
})
