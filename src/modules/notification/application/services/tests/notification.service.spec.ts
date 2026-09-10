import { NotificationService } from "../notification.service"

describe("NotificationService", () => {
  let sut: NotificationService

  beforeEach(() => {
    sut = new NotificationService()
  })

  it("delivers an event only to the requested user", () => {
    const firstUserEvents: unknown[] = []
    const secondUserEvents: unknown[] = []
    const event = {
      type: "weight-log-notification",
      data: { message: "Update your weight" },
    }

    const firstSubscription = sut.connect("user-1").subscribe(eventValue => firstUserEvents.push(eventValue))
    const secondSubscription = sut.connect("user-2").subscribe(eventValue => secondUserEvents.push(eventValue))

    expect(sut.notify("user-1", event)).toBe(true)
    expect(firstUserEvents).toEqual([event])
    expect(secondUserEvents).toEqual([])

    firstSubscription.unsubscribe()
    secondSubscription.unsubscribe()
  })

  it("delivers events to multiple connections for the same user", () => {
    const firstConnectionEvents: unknown[] = []
    const secondConnectionEvents: unknown[] = []

    const event = {
      type: "weight-log-notification",
      data: {},
    }

    const firstSubscription = sut.connect("user-1").subscribe(eventValue => firstConnectionEvents.push(eventValue))
    const secondSubscription = sut.connect("user-1").subscribe(eventValue => secondConnectionEvents.push(eventValue))

    expect(sut.notify("user-1", event)).toBe(true)
    expect(firstConnectionEvents).toEqual([event])
    expect(secondConnectionEvents).toEqual([event])

    firstSubscription.unsubscribe()
    secondSubscription.unsubscribe()
  })

  it("returns false when the user has no active connection", () => {
    expect(
      sut.notify("offline-user", {
        type: "notification",
        data: {},
      }),
    ).toBe(false)
  })

  it("stops delivering events after a connection unsubscribes", () => {
    const events: unknown[] = []
    const subscription = sut.connect("user-1").subscribe(eventValue => events.push(eventValue))

    subscription.unsubscribe()

    expect(sut.notify("user-1", { type: "notification", data: {} })).toBe(false)
    expect(events).toEqual([])
  })
})
