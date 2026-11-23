import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import type { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import type { HealthProfileRepository } from "src/modules/health-profile/domain/repositories/health-profile.repository"
import type { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import type { WeatherRepository } from "src/modules/weather/domain/repositories/weather.repository"
import type { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import type { CompletedWorkoutSessionRepository } from "src/modules/workout/workout-session/domain/repositories/completed-workout-session.repository"
import { HydrationGoalService } from "./hydration-goal.service"

const TIMEZONE = "America/Sao_Paulo"
// 23/11/2026 (segunda-feira), 15h em São Paulo
const NOW = new Date("2026-11-23T18:00:00.000Z")
const TODAY = new Date("2026-11-23T00:00:00.000Z")
const TOMORROW = new Date("2026-11-24T00:00:00.000Z")

const profile = {
  userId: "user-1",
  birthDate: new Date("1996-01-01T00:00:00.000Z"),
  biologicalSex: "MALE",
  currentWeightInKg: 90,
  heightInCm: 185,
  sweatLevel: null,
  timezone: TIMEZONE,
  approximateLatitude: -23.6,
  approximateLongitude: -46.6,
  locationUpdatedAt: new Date("2026-11-22T10:00:00.000Z"),
}

describe("HydrationGoalService", () => {
  const profileRepository = { findOne: jest.fn() }
  const workoutPreferenceRepository = { findOne: jest.fn() }
  const dietPreferenceRepository = { findOne: jest.fn() }
  const healthProfileRepository = { findOne: jest.fn() }
  const completedWorkoutSessionRepository = { findManyByPeriod: jest.fn() }
  const weatherRepository = { findDailyClimate: jest.fn() }

  const sut = new HydrationGoalService(
    profileRepository as unknown as ProfileRepository,
    workoutPreferenceRepository as unknown as WorkoutPreferenceRepository,
    dietPreferenceRepository as unknown as DietPreferenceRepository,
    healthProfileRepository as unknown as HealthProfileRepository,
    completedWorkoutSessionRepository as unknown as CompletedWorkoutSessionRepository,
    weatherRepository as unknown as WeatherRepository,
  )

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers({ now: NOW })
    profileRepository.findOne.mockResolvedValue(profile)
    workoutPreferenceRepository.findOne.mockResolvedValue({
      availableWeekDays: ["MONDAY"],
      availableTimePerDayInSeconds: 3600,
      trainingStyle: null,
    })
    dietPreferenceRepository.findOne.mockResolvedValue({ id: "diet-preference-1" })
    healthProfileRepository.findOne.mockResolvedValue(null)
    completedWorkoutSessionRepository.findManyByPeriod.mockResolvedValue([])
    weatherRepository.findDailyClimate.mockResolvedValue({
      maxApparentTemperatureInCelsius: 32,
      relativeHumidityAtMax: 40,
      elevationInMeters: 760,
    })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("adds the planned training and today's climate", async () => {
    const [goal] = await sut.calculateForDays({
      userId: "user-1",
      timezone: TIMEZONE,
      days: [{ date: TODAY, frozenClimate: null }],
    })

    expect(goal).toMatchObject({
      baseGoalInMl: 2520,
      trainingAdjustmentInMl: 600,
      climateAdjustmentInMl: 500,
      maxApparentTemperatureInCelsius: 32,
      dailyGoalInMl: 3620,
    })
    expect(weatherRepository.findDailyClimate).toHaveBeenCalledWith({
      gridKey: "-23.6:-46.6",
      timezone: TIMEZONE,
      date: TODAY,
    })
  })

  it("uses the synced session duration and leaves other days without climate", async () => {
    completedWorkoutSessionRepository.findManyByPeriod.mockResolvedValue([
      { startedAt: new Date("2026-11-24T12:00:00.000Z"), completedAt: new Date("2026-11-24T12:30:00.000Z") },
    ])

    const [, tomorrow] = await sut.calculateForDays({
      userId: "user-1",
      timezone: TIMEZONE,
      days: [
        { date: TODAY, frozenClimate: null },
        { date: TOMORROW, frozenClimate: null },
      ],
    })

    expect(tomorrow).toMatchObject({ trainingAdjustmentInMl: 300, climateAdjustmentInMl: null })
  })

  it("keeps the frozen climate of the day without querying the weather", async () => {
    const [goal] = await sut.calculateForDays({
      userId: "user-1",
      timezone: TIMEZONE,
      days: [{ date: TODAY, frozenClimate: { climateAdjustmentInMl: 250, maxApparentTemperatureInCelsius: 27 } }],
    })

    expect(goal.climateAdjustmentInMl).toBe(250)
    expect(weatherRepository.findDailyClimate).not.toHaveBeenCalled()
  })

  it("ignores a stale location", async () => {
    profileRepository.findOne.mockResolvedValue({ ...profile, locationUpdatedAt: new Date("2026-11-01T00:00:00.000Z") })

    const [goal] = await sut.calculateForDays({
      userId: "user-1",
      timezone: TIMEZONE,
      days: [{ date: TODAY, frozenClimate: null }],
    })

    expect(goal.climateAdjustmentInMl).toBeNull()
  })

  it("adds pregnancy only before the due date and follows a fluid restriction", async () => {
    healthProfileRepository.findOne.mockResolvedValueOnce({
      reproductiveStatus: "PREGNANT",
      pregnancyDueDate: new Date("2026-10-01T00:00:00.000Z"),
      fluidRestrictionInMl: null,
    })
    const [pastDue] = await sut.calculateForDays({
      userId: "user-1",
      timezone: TIMEZONE,
      days: [{ date: TOMORROW, frozenClimate: null }],
    })
    expect(pastDue.reproductiveAdjustmentInMl).toBe(0)

    healthProfileRepository.findOne.mockResolvedValueOnce({
      reproductiveStatus: "NONE",
      pregnancyDueDate: null,
      fluidRestrictionInMl: 1500,
    })
    const [restricted] = await sut.calculateForDays({
      userId: "user-1",
      timezone: TIMEZONE,
      days: [{ date: TODAY, frozenClimate: null }],
    })
    expect(restricted.dailyGoalInMl).toBe(1500)
  })

  it("requires a complete account", async () => {
    dietPreferenceRepository.findOne.mockResolvedValue(null)

    await expect(
      sut.calculateForDays({ userId: "user-1", timezone: TIMEZONE, days: [{ date: TODAY, frozenClimate: null }] }),
    ).rejects.toBeInstanceOf(IncompleteAccountError)
  })
})
