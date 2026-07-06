import {
  CallHandler,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NestInterceptor,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { FastifyRequest } from "fastify";
import { constants } from "src/common/constants";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietPreferenceRepository } from "src/modules/diet/preference/domain/repositories/diet-preference.repository";

@Injectable()
export class DietPreferencesInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler) {
    const requireDietPreference = this.reflector.getAllAndOverride<boolean>(constants.REQUIRE_DIET_PREFERENCE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (requireDietPreference) {
      const request = context.switchToHttp().getRequest<FastifyRequest>();
      const user = request.user;

      if (!user) {
        throw new UnauthorizedException({
          message: "Usuário não autenticado.",
          code: "UNAUTHENTICATED_USER",
        });
      }

      const dietPreference = await this.dietPreferenceRepository.findOne(user.id);

      if (!dietPreference) {
        throw new ForbiddenException({
          message: "Defina as preferência de dieta para continuar",
          code: "DIET_PREFERENCE_REQUIRED",
        });
      }

      this.requestContext.setDietPreference = dietPreference;
    }

    return next.handle();
  }
}
