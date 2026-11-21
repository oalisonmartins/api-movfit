import { Module } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NotificationService } from "./application/services/notification.service"
import { NotificationPublisher } from "./domain/contracts/notification-publisher.contract"
import { NotificationController } from "./http/notification.controller"

@Module({
  controllers: [NotificationController],
  providers: [
    NotificationService,
    RequestContextService,
    {
      provide: NotificationPublisher,
      useExisting: NotificationService,
    },
  ],
  exports: [NotificationPublisher],
})
export class NotificationModule {}
