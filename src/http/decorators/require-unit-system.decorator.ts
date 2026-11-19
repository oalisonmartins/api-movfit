import { SetMetadata } from "@nestjs/common"

export const REQUIRE_UNIT_SYSTEM_KEY = "require_unit_system" as const

export const RequireUnitSystem = () => SetMetadata(REQUIRE_UNIT_SYSTEM_KEY, true)
