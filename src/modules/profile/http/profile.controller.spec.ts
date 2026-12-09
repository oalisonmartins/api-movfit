import { Test } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateProfileUseCase } from "../application/use-cases/create-profile.use-case"
import { DeleteProfileLocationUseCase } from "../application/use-cases/delete-profile-location.use-case"
import { GetProfileUseCase } from "../application/use-cases/get-profile.use-case"
import { UpdateProfileUseCase } from "../application/use-cases/update-profile.use-case"
import { UpdateProfileLocationUseCase } from "../application/use-cases/update-profile-location.use-case"
import { ProfileController } from "./profile.controller"

describe("ProfileController", () => {
  it("presents the profile in the unit system of the profile", async () => {
    const updateProfileUseCase = {
      execute: jest.fn().mockResolvedValue({
        profile: {
          id: "profile-1",
          userId: "user-1",
          goal: "MAINTENANCE",
          activityLevel: "MODERATELY_ACTIVE",
          biologicalSex: "MALE",
          unitSystem: "IMPERIAL",
          birthDate: new Date("1995-05-10T00:00:00.000Z"),
          heightInCm: 178,
          currentWeightInKg: 81.6466266,
          targetWeightInKg: null,
          timezone: "America/Sao_Paulo",
          language: "pt",
          locale: "pt-BR",
        },
      }),
    }
    const module = await Test.createTestingModule({
      controllers: [ProfileController],
      providers: [
        { provide: UpdateProfileUseCase, useValue: updateProfileUseCase },
        { provide: GetProfileUseCase, useValue: {} },
        { provide: CreateProfileUseCase, useValue: {} },
        { provide: UpdateProfileLocationUseCase, useValue: {} },
        { provide: DeleteProfileLocationUseCase, useValue: {} },
      ],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()
    const sut = module.get(ProfileController)

    const { profile } = await sut.updateProfile({ goal: "MAINTENANCE" })

    expect(profile).toMatchObject({ unitSystem: "IMPERIAL", height: 70, currentWeight: 180, targetWeight: null })
  })
})
