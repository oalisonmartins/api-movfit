import type { RequestContextService } from "src/shared/context/request-context.service"
import type { DailyStepCountRepository } from "../../domain/repositories/daily-step-count.repository"
import { DeleteDailyStepCountsUseCase } from "./delete-daily-step-counts.use-case"

describe("DeleteDailyStepCountsUseCase", () => {
  const dailyStepCountRepository = { deleteAllByUserId: jest.fn() }
  const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
  const sut = new DeleteDailyStepCountsUseCase(
    dailyStepCountRepository as unknown as DailyStepCountRepository,
    requestContext as unknown as RequestContextService,
  )

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("deletes all step counts of the authenticated user", async () => {
    await expect(sut.execute()).resolves.toBeUndefined()

    expect(dailyStepCountRepository.deleteAllByUserId).toHaveBeenCalledWith("user-1")
  })
})
