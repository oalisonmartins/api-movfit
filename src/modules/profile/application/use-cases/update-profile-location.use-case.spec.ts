import { RequestContextService } from "src/shared/context/request-context.service"
import type { Profile } from "../../domain/entities/profile.entity"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import { ProfileNotFoundError } from "../errors/profile-not-found.error"
import { UpdateProfileLocationUseCase } from "./update-profile-location.use-case"

describe("UpdateProfileLocationUseCase", () => {
  const profileRepository = { findOne: jest.fn(), updateLocation: jest.fn() }
  const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
  const sut = new UpdateProfileLocationUseCase(
    profileRepository as unknown as ProfileRepository,
    requestContext as unknown as RequestContextService,
  )

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("stores only the rounded location", async () => {
    profileRepository.findOne.mockResolvedValue({ id: "profile-1" } as Profile)

    await sut.execute({ latitude: -23.55052, longitude: -46.633308 })

    expect(profileRepository.updateLocation).toHaveBeenCalledWith({
      userId: "user-1",
      location: { approximateLatitude: -23.6, approximateLongitude: -46.6, updatedAt: expect.any(Date) },
    })
  })

  it("requires a profile", async () => {
    profileRepository.findOne.mockResolvedValue(null)

    await expect(sut.execute({ latitude: 0, longitude: 0 })).rejects.toBeInstanceOf(ProfileNotFoundError)
    expect(profileRepository.updateLocation).not.toHaveBeenCalled()
  })
})
