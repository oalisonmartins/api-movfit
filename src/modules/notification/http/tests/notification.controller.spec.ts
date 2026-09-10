import { firstValueFrom, of } from "rxjs"
import { NotificationController } from "../notification.controller"

describe("NotificationController", () => {
  let controller: NotificationController

  const notificationService = {
    connect: jest.fn(),
  }

  const requestContext = {
    getUserId: jest.fn(),
  }

  beforeEach(() => {
    controller = new NotificationController(notificationService as any, requestContext as any)
  })

  it("opens the stream for the authenticated user", async () => {
    const notificationStream = of({ type: "notification", data: {} })

    notificationService.connect.mockReturnValue(notificationStream)
    requestContext.getUserId.mockReturnValue("user_1")

    const result = controller.stream()

    expect(requestContext.getUserId).toHaveBeenCalledTimes(1)
    expect(notificationService.connect).toHaveBeenCalledWith("user_1")
    await expect(firstValueFrom(result)).resolves.toEqual({
      type: "notification",
      data: {},
    })
  })
})
