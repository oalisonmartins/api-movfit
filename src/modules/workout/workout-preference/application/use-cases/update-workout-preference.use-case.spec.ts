import { Test } from "@nestjs/testing"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { InvalidAvailableWeekDaysError } from "src/modules/workout/application/errors/invalid-available-week-days.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPreferenceRepository } from "../../domain/repositories/workout-preference.repository"
import { UpdateWorkoutPreferenceUseCase } from "./update-workout-preference.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const workoutPreferenceRepository = {
    findOne: jest.fn().mockResolvedValue({ id: "preference-1", userId: USER_ID }),
    update: jest.fn().mockResolvedValue({ id: "preference-1", userId: USER_ID }),
  }

  const module = await Test.createTestingModule({
    providers: [
      UpdateWorkoutPreferenceUseCase,
      { provide: WorkoutPreferenceRepository, useValue: workoutPreferenceRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(UpdateWorkoutPreferenceUseCase), workoutPreferenceRepository }
}

describe("UpdateWorkoutPreferenceUseCase", () => {
  it("recalculates the available time per day from the sessions duration", async () => {
    const { sut, workoutPreferenceRepository } = await makeSut()

    await sut.execute({ sessionsDuration: "LONG" })

    expect(workoutPreferenceRepository.update).toHaveBeenCalledWith(
      expect.objectContaining({ userId: USER_ID, sessionsDuration: "LONG", availableTimePerDayInSeconds: 6000 }),
    )
  })

  it("updates the week days and derives the days per week", async () => {
    const { sut, workoutPreferenceRepository } = await makeSut()

    await sut.execute({ availableWeekDays: ["SUNDAY", "MONDAY"] })

    expect(workoutPreferenceRepository.update).toHaveBeenCalledWith(
      expect.objectContaining({ availableWeekDays: ["MONDAY", "SUNDAY"], availableDaysPerWeek: 2 }),
    )
  })

  it("keeps the omitted fields untouched", async () => {
    const { sut, workoutPreferenceRepository } = await makeSut()

    await sut.execute({ experienceLevel: "ADVANCED" })

    expect(workoutPreferenceRepository.update).toHaveBeenCalledWith({
      userId: USER_ID,
      experienceLevel: "ADVANCED",
      sessionsDuration: undefined,
      availableTimePerDayInSeconds: undefined,
      availableWeekDays: undefined,
      availableDaysPerWeek: undefined,
      emphasizedMuscles: undefined,
    })
  })

  it("rejects invalid week days", async () => {
    const { sut, workoutPreferenceRepository } = await makeSut()

    await expect(sut.execute({ availableWeekDays: [] })).rejects.toBeInstanceOf(InvalidAvailableWeekDaysError)
    expect(workoutPreferenceRepository.update).not.toHaveBeenCalled()
  })

  it("throws when the user has no workout preference", async () => {
    const { sut, workoutPreferenceRepository } = await makeSut()
    workoutPreferenceRepository.findOne.mockResolvedValue(null)

    await expect(sut.execute({ experienceLevel: "ADVANCED" })).rejects.toBeInstanceOf(IncompleteAccountError)
  })
})
