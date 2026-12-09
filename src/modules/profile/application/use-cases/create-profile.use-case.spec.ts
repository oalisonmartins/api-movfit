import { Test } from "@nestjs/testing"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { InvalidBirthDateError } from "../errors/invalid-birth-date.error"
import { InvalidHeightError } from "../errors/invalid-height.error"
import { InvalidWeightError } from "../errors/invalid-weight.error"
import type { CreateProfileInput } from "../types/create-profile.type"
import { CreateProfileUseCase } from "./create-profile.use-case"

const makeInput = (overrides: Partial<CreateProfileInput> = {}): CreateProfileInput => ({
  goal: "LOSE_FAT",
  activityLevel: "MODERATELY_ACTIVE",
  biologicalSex: "MALE",
  birthDate: new Date("1995-05-10T00:00:00.000Z"),
  currentWeight: 80,
  height: 178,
  timezone: "America/Sao_Paulo",
  language: "pt",
  locale: "pt-BR",
  unitSystem: "METRIC",
  ...overrides,
})

describe("CreateProfileUseCase", () => {
  const profileRepository = { findOne: jest.fn().mockResolvedValue(null), create: jest.fn() }
  let sut: CreateProfileUseCase

  beforeEach(async () => {
    jest.clearAllMocks()

    const module = await Test.createTestingModule({
      providers: [
        CreateProfileUseCase,
        { provide: ProfileRepository, useValue: profileRepository },
        { provide: RequestContextService, useValue: { getUserId: () => "user-1" } },
      ],
    }).compile()

    sut = module.get(CreateProfileUseCase)
  })

  it("rejects metric values outside the allowed ranges without persisting", async () => {
    await expect(sut.execute(makeInput({ currentWeight: -50 }))).rejects.toThrow(InvalidWeightError)
    await expect(sut.execute(makeInput({ targetWeight: 10 }))).rejects.toThrow(InvalidWeightError)
    await expect(sut.execute(makeInput({ height: 300 }))).rejects.toThrow(InvalidHeightError)
    await expect(sut.execute(makeInput({ birthDate: new Date("2090-01-01T00:00:00.000Z") }))).rejects.toThrow(
      InvalidBirthDateError,
    )
    expect(profileRepository.create).not.toHaveBeenCalled()
  })
})
