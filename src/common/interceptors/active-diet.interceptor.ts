import { CallHandler, ExecutionContext, ForbiddenException, Injectable, NestInterceptor } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { FastifyRequest } from "fastify";
import { constants } from "src/common/constants";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository";

@Injectable()
export class ActiveDietInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly dietRepository: DietRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler) {
    const requireActiveDiet = this.reflector.get<boolean>(constants.REQUIRE_ACTIVE_DIET_KEY, context.getHandler());

    if (requireActiveDiet) {
      const request = context.switchToHttp().getRequest<FastifyRequest>();
      const user = request.user;

      const [activeDiet] = await this.dietRepository.findMany(user!.id, true);

      if (!activeDiet) {
        throw new ForbiddenException({
          message: "É necessário ter uma dieta ativa para continuar",
          code: "ACTIVE_DIET_REQUIRED",
        });
      }

      this.requestContext.setActiveDiet = activeDiet;
    }

    return next.handle();
  }
}
