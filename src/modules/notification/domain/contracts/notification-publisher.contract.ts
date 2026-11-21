import type { UserNotification } from "./types/user-notification.type"

export abstract class NotificationPublisher {
  abstract notify(userId: string, notification: UserNotification): boolean
}
