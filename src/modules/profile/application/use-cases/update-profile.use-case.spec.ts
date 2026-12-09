import { Test } from "@nestjs/testing"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { InvalidBirthDateError } from "../errors/invalid-birth-date.error"
import { InvalidHeightError } from "../errors/invalid-height.error"
import { InvalidWeightError } from "../errors/invalid-weight.error"
import { UpdateProfileUseCase } from "./update-profile.use-case"

const USER_ID = "user-1"

const makeProfile = () => ({
  id: "profile-1",
  userId: USER_ID,
  goal: "LOSE_FAT",
  activityLevel: "MODERATELY_ACTIVE",
  biologicalSex: "MALE",
  unitSystem: "METRIC",
  birthDate: new Date("1995-05-10T00:00:00.000Z"),
  heightInCm: 178,
  currentWeightInKg: 80,
  targetWeightInKg: 74,
  timezone: "America/Sao_Paulo",
  language: "pt",
  locale: "pt-BR",
  createdAt: new Date(),
  updatedAt: new Date(),
})

const makeSut = async (unitSystem: UnitSystem = "METRIC") => {
  const profileRepository = { update: jest.fn().mockResolvedValue(makeProfile()) }

  const module = await Test.createTestingModule({
    providers: [
      UpdateProfileUseCase,
      { provide: ProfileRepository, useValue: profileRepository },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => USER_ID, getUnitSystem: () => unitSystem, getTimezone: () => "America/Sao_Paulo" },
      },
    ],
  }).compile()

  return { sut: module.get(UpdateProfileUseCase), profileRepository }
}

describe("UpdateProfileUseCase", () => {
  it("delegates the current weight, in kg, to the repository", async () => {
    const { sut, profileRepository } = await makeSut()

    await sut.execute({ currentWeight: 80 })

    expect(profileRepository.update).toHaveBeenCalledWith(USER_ID, expect.objectContaining({ currentWeightInKg: 80 }))
  })

  it("does not send a current weight when the weight is not informed", async () => {
    const { sut, profileRepository } = await makeSut()

    await sut.execute({ height: 180 })

    const [, profileInput] = profileRepository.update.mock.calls[0]
    expect(profileInput.currentWeightInKg).toBeUndefined()
  })

  it("converts imperial measurements to the metric units persisted", async () => {
    const { sut, profileRepository } = await makeSut("IMPERIAL")

    await sut.execute({ height: 70, currentWeight: 180, targetWeight: 165 })

    const [, profileInput] = profileRepository.update.mock.calls[0]
    expect(profileInput.heightInCm).toBe(178)
    expect(profileInput.currentWeightInKg).toBeCloseTo(81.6466, 4)
    expect(profileInput.targetWeightInKg).toBeCloseTo(74.8427, 4)
  })

  it("interprets the values in the unit system sent in the same request", async () => {
    const { sut, profileRepository } = await makeSut("METRIC")

    await sut.execute({ unitSystem: "IMPERIAL", currentWeight: 180 })

    const [, profileInput] = profileRepository.update.mock.calls[0]
    expect(profileInput.unitSystem).toBe("IMPERIAL")
    expect(profileInput.currentWeightInKg).toBeCloseTo(81.6466, 4)
  })

  it("presents the profile in the unit system of the profile", async () => {
    const { sut, profileRepository } = await makeSut("IMPERIAL")
    profileRepository.update.mockResolvedValue({
      ...makeProfile(),
      unitSystem: "IMPERIAL",
      heightInCm: 178,
      currentWeightInKg: 81.6466266,
      targetWeightInKg: null,
    })

    const { profile } = await sut.execute({ goal: "MAINTENANCE" })

    expect(profile).toMatchObject({ unitSystem: "IMPERIAL", height: 70, currentWeight: 180, targetWeight: null })
  })

  it("rejects metric values outside the allowed ranges without persisting", async () => {
    const { sut, profileRepository } = await makeSut()

    await expect(sut.execute({ currentWeight: -50 })).rejects.toThrow(InvalidWeightError)
    await expect(sut.execute({ targetWeight: 501 })).rejects.toThrow(InvalidWeightError)
    await expect(sut.execute({ height: 300 })).rejects.toThrow(InvalidHeightError)
    await expect(sut.execute({ birthDate: new Date("2090-01-01T00:00:00.000Z") })).rejects.toThrow(
      InvalidBirthDateError,
    )
    expect(profileRepository.update).not.toHaveBeenCalled()
  })

  it("converts pounds before checking the weight range", async () => {
    const { sut } = await makeSut("IMPERIAL")

    await expect(sut.execute({ currentWeight: 1200 })).rejects.toThrow(InvalidWeightError)
  })
})
