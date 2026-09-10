import { NotificationService } from "../notification.service"

describe("NotificationService performance", () => {
  const notificationCount = 200
  let service: NotificationService

  beforeEach(() => {
    service = new NotificationService()
  })

  it("delivers 200 simultaneous notifications to 200 users", async () => {
    const receivedEvents = new Map<string, unknown[]>()
    const subscriptions = Array.from({ length: notificationCount }, (_, index) => {
      const userId = `user-${index}`
      const userEvents: unknown[] = []

      receivedEvents.set(userId, userEvents)

      return service.connect(userId).subscribe(event => userEvents.push(event))
    })

    const start = performance.now()

    const delivered = await Promise.all(
      Array.from({ length: notificationCount }, (_, index) => {
        const userId = `user-${index}`

        return Promise.resolve(
          service.notify(userId, {
            type: "weight-log-notification",
            data: { userId },
          }),
        )
      }),
    )

    const elapsedMilliseconds = performance.now() - start

    expect(delivered).toHaveLength(notificationCount)
    expect(delivered.every(Boolean)).toBe(true)
    expect(receivedEvents.size).toBe(notificationCount)

    for (let index = 0; index < notificationCount; index += 1) {
      expect(receivedEvents.get(`user-${index}`)).toEqual([
        {
          type: "weight-log-notification",
          data: { userId: `user-${index}` },
        },
      ])
    }

    expect(elapsedMilliseconds).toBeLessThan(1000)
    subscriptions.forEach(subscription => {
      subscription.unsubscribe()
    })
  })

  it("delivers one notification to 200 simultaneous connections", () => {
    const receivedEvents: unknown[][] = []
    const event = {
      type: "weight-log-notification",
      data: { message: "Update your weight" },
    }
    const subscriptions = Array.from({ length: notificationCount }, () => {
      const connectionEvents: unknown[] = []
      receivedEvents.push(connectionEvents)

      return service.connect("user-1").subscribe(value => connectionEvents.push(value))
    })

    expect(service.notify("user-1", event)).toBe(true)
    expect(receivedEvents).toHaveLength(notificationCount)
    expect(receivedEvents.every(events => events.length === 1 && events[0] === event)).toBe(true)

    subscriptions.forEach(subscription => {
      subscription.unsubscribe()
    })
  })
})
