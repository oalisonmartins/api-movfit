import { Injectable, MessageEvent } from "@nestjs/common"
import { finalize, Observable, Subject } from "rxjs"

@Injectable()
export class NotificationService {
  private readonly clients = new Map<string, Set<Subject<MessageEvent>>>()

  connect(userId: string): Observable<MessageEvent> {
    const subject = new Subject<MessageEvent>()
    const userClients = this.clients.get(userId) ?? new Set()

    userClients.add(subject)
    this.clients.set(userId, userClients)

    return subject.asObservable().pipe(finalize(() => this.disconnect(userId, subject)))
  }

  private disconnect(userId: string, subject: Subject<MessageEvent>) {
    const userClients = this.clients.get(userId)

    if (!userClients) {
      return
    }

    userClients.delete(subject)

    if (userClients.size === 0) {
      this.clients.delete(userId)
    }
  }

  notify(userId: string, event: MessageEvent): boolean {
    const userClients = this.clients.get(userId)

    if (!userClients?.size) {
      return false
    }

    for (const client of userClients) {
      client.next(event)
    }

    return true
  }
}
