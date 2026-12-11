import { applyDecorators } from "@nestjs/common"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { IsPublic } from "./is-public.decorator"

export function PublicRoute() {
  return applyDecorators(IsPublic(), SkipOnboarding())
}
