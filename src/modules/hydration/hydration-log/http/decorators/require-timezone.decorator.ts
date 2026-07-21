import { SetMetadata } from "@nestjs/common"

export const REQUIRE_TIMEZONE_KEY = "require_timezone"

export const RequireTimezone = () => SetMetadata(REQUIRE_TIMEZONE_KEY, true)
