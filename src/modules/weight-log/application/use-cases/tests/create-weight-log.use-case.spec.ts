import { CreateWeightLogUseCase } from "../create-weight-log.use-case"

describe("CreateWeightLogUseCase", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("creates a weight log for the authenticated user using the current UTC day", async () => {
    const now = new Date("2026-01-16T15:45:00.000Z")
    jest.useFakeTimers()
    jest.setSystemTime(now)

    const weightLogRepository = {
      create: jest.fn().mockResolvedValue({
        id: "weight-log-1",
        userId: "user-1",
        weightInKg: 82.4,
        date: new Date("2026-01-16T00:00:00.000Z"),
      }),
    }
    const requestContext = {
      getUserId: jest.fn().mockReturnValue("user-1"),
    }
    const useCase = new CreateWeightLogUseCase(weightLogRepository as any, requestContext as any)

    await useCase.execute({
      weightInKg: 82.4,
      date: new Date("2026-01-01T00:00:00.000Z"),
    })

    expect(requestContext.getUserId).toHaveBeenCalledTimes(1)
    expect(weightLogRepository.create).toHaveBeenCalledWith({
      userId: "user-1",
      weightInKg: 82.4,
      date: new Date("2026-01-01T00:00:00.000Z"),
    })
  })
})
