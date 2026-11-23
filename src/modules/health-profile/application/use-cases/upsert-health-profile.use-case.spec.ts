import { RequestContextService } from "src/shared/context/request-context.service"
import { HealthProfileRepository } from "../../domain/repositories/health-profile.repository"
import { FluidRestrictionOutOfRangeError } from "../errors/fluid-restriction-out-of-range.error"
import { HealthDataConsentRequiredError } from "../errors/health-data-consent-required.error"
import { InvalidPregnancyDueDateError } from "../errors/invalid-pregnancy-due-date.error"
import type { UpsertHealthProfileUseCaseInput } from "../types/upsert-health-profile.type"
import { UpsertHealthProfileUseCase } from "./upsert-health-profile.use-case"

describe("UpsertHealthProfileUseCase", () => {
  const healthProfileRepository = { findOne: jest.fn(), upsert: jest.fn() }
  const requestContext = {
    getUserId: jest.fn().mockReturnValue("user-1"),
    getTimezone: jest.fn().mockReturnValue("America/Sao_Paulo"),
    getUnitSystem: jest.fn().mockReturnValue("METRIC"),
  }
  const sut = new UpsertHealthProfileUseCase(
    healthProfileRepository as unknown as HealthProfileRepository,
    requestContext as unknown as RequestContextService,
  )

  const input: UpsertHealthProfileUseCaseInput = {
    hasConsented: true,
    reproductiveStatus: "NONE",
    hasDiabetes: false,
    hasKidneyDisease: false,
  }

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers({ now: new Date("2026-11-22T15:00:00.000Z") })
    healthProfileRepository.findOne.mockResolvedValue(null)
    healthProfileRepository.upsert.mockImplementation(data => Promise.resolve(data))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("requires explicit consent", async () => {
    await expect(sut.execute({ ...input, hasConsented: false })).rejects.toBeInstanceOf(HealthDataConsentRequiredError)
    expect(healthProfileRepository.upsert).not.toHaveBeenCalled()
  })

  it("requires a due date within 42 weeks during pregnancy", async () => {
    await expect(sut.execute({ ...input, reproductiveStatus: "PREGNANT" })).rejects.toBeInstanceOf(
      InvalidPregnancyDueDateError,
    )
    await expect(
      sut.execute({
        ...input,
        reproductiveStatus: "PREGNANT",
        pregnancyDueDate: new Date("2028-01-01T00:00:00.000Z"),
      }),
    ).rejects.toBeInstanceOf(InvalidPregnancyDueDateError)
  })

  it("drops the due date when not pregnant", async () => {
    await sut.execute({ ...input, reproductiveStatus: "LACTATING", pregnancyDueDate: new Date("2027-03-01") })

    expect(healthProfileRepository.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ reproductiveStatus: "LACTATING", pregnancyDueDate: null }),
    )
  })

  it("converts the fluid restriction and checks its range", async () => {
    requestContext.getUnitSystem.mockReturnValueOnce("IMPERIAL")
    await sut.execute({ ...input, fluidRestriction: 50 })

    expect(healthProfileRepository.upsert).toHaveBeenCalledWith(expect.objectContaining({ fluidRestrictionInMl: 1479 }))

    await expect(sut.execute({ ...input, fluidRestriction: 100 })).rejects.toBeInstanceOf(
      FluidRestrictionOutOfRangeError,
    )
  })

  it("keeps the original consent date on updates", async () => {
    const consentedAt = new Date("2026-01-01T00:00:00.000Z")
    healthProfileRepository.findOne.mockResolvedValue({ consentedAt })

    await sut.execute(input)

    expect(healthProfileRepository.upsert).toHaveBeenCalledWith(expect.objectContaining({ consentedAt }))
  })
})
