import { Injectable } from "@nestjs/common"
import { finalize, type Observable, Subject } from "rxjs"
import { NotificationPublisher } from "../../domain/contracts/notification-publisher.contract"
import type { UserNotification } from "../../domain/contracts/types/user-notification.type"

@Injectable()
export class NotificationService extends NotificationPublisher {
  private readonly connectionsByUserId = new Map<string, Set<Subject<UserNotification>>>()

  connect(userId: string): Observable<UserNotification> {
    const connection = new Subject<UserNotification>()
    const userConnections = this.connectionsByUserId.get(userId) ?? new Set<Subject<UserNotification>>()

    userConnections.add(connection)
    this.connectionsByUserId.set(userId, userConnections)

    return connection.asObservable().pipe(finalize(() => this.disconnect(userId, connection)))
  }

  notify(userId: string, notification: UserNotification): boolean {
    const userConnections = this.connectionsByUserId.get(userId)

    if (!userConnections?.size) {
      return false
    }

    for (const connection of userConnections) {
      connection.next(notification)
    }

    return true
  }

  private disconnect(userId: string, connection: Subject<UserNotification>): void {
    const userConnections = this.connectionsByUserId.get(userId)

    if (!userConnections) {
      return
    }

    userConnections.delete(connection)

    if (userConnections.size === 0) {
      this.connectionsByUserId.delete(userId)
    }
  }
}
