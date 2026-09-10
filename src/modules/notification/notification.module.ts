import { Module } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NotificationService } from "./application/services/notification.service"
import { NotificationController } from "./http/notification.controller"

@Module({
  controllers: [NotificationController],
  providers: [NotificationService, RequestContextService],
  exports: [NotificationService],
})
export class NotificationModule {}
