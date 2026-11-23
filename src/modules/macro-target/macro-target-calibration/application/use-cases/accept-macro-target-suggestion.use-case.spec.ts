import type { RecalculateDietPortionsService } from "src/modules/diet/application/services/recalculate-diet-portions.service"
import type { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import type { MacroTargetSuggestionRepository } from "src/modules/macro-target/domain/repositories/macro-target-suggestion.repository"
import type { RequestContextService } from "src/shared/context/request-context.service"
import { MacroTargetSuggestionNotFoundError } from "../errors/macro-target-suggestion-not-found.error"
import { MacroTargetSuggestionNotPendingError } from "../errors/macro-target-suggestion-not-pending.error"
import type { MacroTargetSubjectService } from "../services/macro-target-subject.service"
import { AcceptMacroTargetSuggestionUseCase } from "./accept-macro-target-suggestion.use-case"

describe("AcceptMacroTargetSuggestionUseCase", () => {
  const suggestionRepository = { findOne: jest.fn(), accept: jest.fn() }
  const macroTargetService = { getOrCalculate: jest.fn() }
  const recalculateDietPortions = { recalculateForUser: jest.fn() }
  const subjectService = { findOrFail: jest.fn() }
  const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }

  const sut = new AcceptMacroTargetSuggestionUseCase(
    suggestionRepository as unknown as MacroTargetSuggestionRepository,
    macroTargetService as unknown as MacroTargetService,
    recalculateDietPortions as unknown as RecalculateDietPortionsService,
    subjectService as unknown as MacroTargetSubjectService,
    requestContext as unknown as RequestContextService,
  )

  const subject = { profile: { id: "profile-1" }, workoutPreference: { id: "wp-1" }, dietPreference: { id: "dp-1" } }

  beforeEach(() => {
    jest.clearAllMocks()
    subjectService.findOrFail.mockResolvedValue(subject)
    macroTargetService.getOrCalculate.mockResolvedValue({ macroTarget: { calories: 1850 } })
  })

  it("stores the calibration, recalculates the target and the diets", async () => {
    suggestionRepository.findOne.mockResolvedValue({ id: "suggestion-1", status: "PENDING" })
    suggestionRepository.accept.mockResolvedValue({ id: "suggestion-1", status: "ACCEPTED" })

    const output = await sut.execute({ suggestionId: "suggestion-1" })

    expect(suggestionRepository.accept).toHaveBeenCalledWith({
      userId: "user-1",
      suggestionId: "suggestion-1",
      respondedAt: expect.any(Date),
    })
    expect(recalculateDietPortions.recalculateForUser).toHaveBeenCalledWith({ userId: "user-1", ...subject })
    expect(output).toMatchObject({ macroTarget: { calories: 1850 }, pendingSuggestion: null })
  })

  it("rejects unknown or already answered suggestions", async () => {
    suggestionRepository.findOne.mockResolvedValueOnce(null)
    await expect(sut.execute({ suggestionId: "x" })).rejects.toBeInstanceOf(MacroTargetSuggestionNotFoundError)

    suggestionRepository.findOne.mockResolvedValueOnce({ id: "x", status: "REJECTED" })
    await expect(sut.execute({ suggestionId: "x" })).rejects.toBeInstanceOf(MacroTargetSuggestionNotPendingError)

    expect(suggestionRepository.accept).not.toHaveBeenCalled()
  })

  it("does not recalculate when another request answered the suggestion first", async () => {
    suggestionRepository.findOne.mockResolvedValue({ id: "suggestion-1", status: "PENDING" })
    suggestionRepository.accept.mockResolvedValue(null)

    await expect(sut.execute({ suggestionId: "suggestion-1" })).rejects.toBeInstanceOf(
      MacroTargetSuggestionNotPendingError,
    )
    expect(macroTargetService.getOrCalculate).not.toHaveBeenCalled()
    expect(recalculateDietPortions.recalculateForUser).not.toHaveBeenCalled()
  })
})
