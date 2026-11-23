import type { HealthProfileRepository } from "src/modules/health-profile/domain/repositories/health-profile.repository"
import type { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import type { MacroTargetForUser } from "src/modules/macro-target/application/types/macro-target-service.type"
import type { EvolutionDataRepository } from "src/modules/macro-target/domain/repositories/evolution-data.repository"
import type { MacroTargetSettingsRepository } from "src/modules/macro-target/domain/repositories/macro-target-settings.repository"
import type { MacroTargetSuggestionRepository } from "src/modules/macro-target/domain/repositories/macro-target-suggestion.repository"
import type { NotificationPublisher } from "src/modules/notification/domain/contracts/notification-publisher.contract"
import type { MacroTargetSubjectService } from "../services/macro-target-subject.service"
import { CheckMacroTargetSuggestionsUseCase } from "./check-macro-target-suggestions.use-case"

const day = (value: number) => new Date(Date.UTC(2026, 10, value))

const forUser = (calories: number, adjustment = 0): MacroTargetForUser =>
  ({
    calculation: { calories, formulaMaintenanceInKcal: 2600, maintenanceInKcal: 2600 + adjustment },
    settings: { userId: "user-1", calibrationAdjustmentInKcal: adjustment, calibratedAt: null },
  }) as unknown as MacroTargetForUser

describe("CheckMacroTargetSuggestionsUseCase", () => {
  const settingsRepository = { findUserIdsAllowingSuggestions: jest.fn() }
  const suggestionRepository = { expirePendingCreatedBefore: jest.fn(), findLatest: jest.fn(), create: jest.fn() }
  const evolutionDataRepository = { findEvolutionData: jest.fn() }
  const healthProfileRepository = { findOne: jest.fn() }
  const macroTargetService = { calculateForUser: jest.fn() }
  const subjectService = { find: jest.fn() }
  const notificationPublisher = { notify: jest.fn() }

  const sut = new CheckMacroTargetSuggestionsUseCase(
    settingsRepository as unknown as MacroTargetSettingsRepository,
    suggestionRepository as unknown as MacroTargetSuggestionRepository,
    evolutionDataRepository as unknown as EvolutionDataRepository,
    healthProfileRepository as unknown as HealthProfileRepository,
    macroTargetService as unknown as MacroTargetService,
    subjectService as unknown as MacroTargetSubjectService,
    notificationPublisher as unknown as NotificationPublisher,
  )

  // Peso estável por 4 semanas, com meta de déficit: o gasto real é menor que o estimado.
  const stableWeight = Array.from({ length: 10 }, (_, index) => ({ date: day(1 + index * 3), weightInKg: 80 }))

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers({ now: new Date("2026-11-28T12:00:00.000Z") })
    settingsRepository.findUserIdsAllowingSuggestions.mockResolvedValue(["user-1"])
    suggestionRepository.findLatest.mockResolvedValue(null)
    healthProfileRepository.findOne.mockResolvedValue(null)
    subjectService.find.mockResolvedValue({
      profile: { timezone: "America/Sao_Paulo", language: "pt" },
      workoutPreference: {},
    })
    evolutionDataRepository.findEvolutionData.mockResolvedValue({ weightLogs: stableWeight, dailyIntakes: [] })
    macroTargetService.calculateForUser.mockImplementation(({ calibrationAdjustmentInKcal }) =>
      Promise.resolve(
        calibrationAdjustmentInKcal === undefined ? forUser(2000) : forUser(2000 + calibrationAdjustmentInKcal),
      ),
    )
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("expires old pending suggestions and suggests a lower target on a plateau", async () => {
    await sut.execute()

    expect(suggestionRepository.expirePendingCreatedBefore).toHaveBeenCalled()
    expect(suggestionRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        method: "WEIGHT_TREND",
        suggestedAdjustmentInKcal: -150,
        currentCalories: 2000,
        suggestedCalories: 1850,
        observedWeeklyWeightChangeInKg: 0,
        weighInCount: 10,
        loggedDaysCount: 0,
        windowInDays: 28,
      }),
    )
    expect(notificationPublisher.notify).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({ type: "macro-target-suggestion-notification" }),
    )
  })

  it("does not suggest during pregnancy or lactation", async () => {
    healthProfileRepository.findOne.mockResolvedValue({ reproductiveStatus: "PREGNANT" })

    await sut.execute()

    expect(suggestionRepository.create).not.toHaveBeenCalled()
  })

  it("does not suggest when the safety limits cancel the change", async () => {
    macroTargetService.calculateForUser.mockResolvedValue(forUser(1500))

    await sut.execute()

    expect(suggestionRepository.create).not.toHaveBeenCalled()
  })

  it("waits while a suggestion is pending", async () => {
    suggestionRepository.findLatest.mockResolvedValue({ status: "PENDING", createdAt: day(20) })

    await sut.execute()

    expect(evolutionDataRepository.findEvolutionData).not.toHaveBeenCalled()
  })

  it("keeps checking other users when one fails", async () => {
    settingsRepository.findUserIdsAllowingSuggestions.mockResolvedValue(["user-1", "user-2"])
    subjectService.find.mockRejectedValueOnce(new Error("db"))

    await sut.execute()

    expect(suggestionRepository.create).toHaveBeenCalledTimes(1)
  })
})
