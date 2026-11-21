import { NotificationService } from "./notification.service"

describe("NotificationService", () => {
  const weightNotification = { type: "weight-log-notification", data: { message: "Hora de registrar seu peso" } }

  it("delivers a notification only to the requested user", () => {
    const sut = new NotificationService()
    const firstUserNotifications: unknown[] = []
    const secondUserNotifications: unknown[] = []

    const firstSubscription = sut.connect("user-1").subscribe(notification => firstUserNotifications.push(notification))
    const secondSubscription = sut
      .connect("user-2")
      .subscribe(notification => secondUserNotifications.push(notification))

    expect(sut.notify("user-1", weightNotification)).toBe(true)
    expect(firstUserNotifications).toEqual([weightNotification])
    expect(secondUserNotifications).toEqual([])

    firstSubscription.unsubscribe()
    secondSubscription.unsubscribe()
  })

  it("delivers a notification to every connection of the same user", () => {
    const sut = new NotificationService()
    const firstConnectionNotifications: unknown[] = []
    const secondConnectionNotifications: unknown[] = []

    const firstSubscription = sut
      .connect("user-1")
      .subscribe(notification => firstConnectionNotifications.push(notification))
    const secondSubscription = sut
      .connect("user-1")
      .subscribe(notification => secondConnectionNotifications.push(notification))

    sut.notify("user-1", weightNotification)

    expect(firstConnectionNotifications).toEqual([weightNotification])
    expect(secondConnectionNotifications).toEqual([weightNotification])

    firstSubscription.unsubscribe()
    secondSubscription.unsubscribe()
  })

  it("returns false when the user has no open connection", () => {
    const sut = new NotificationService()

    expect(sut.notify("offline-user", weightNotification)).toBe(false)
  })

  it("stops delivering after the connection closes", () => {
    const sut = new NotificationService()
    const notifications: unknown[] = []
    const subscription = sut.connect("user-1").subscribe(notification => notifications.push(notification))

    subscription.unsubscribe()

    expect(sut.notify("user-1", weightNotification)).toBe(false)
    expect(notifications).toEqual([])
  })
})
