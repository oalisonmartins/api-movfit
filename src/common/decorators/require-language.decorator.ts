import { SetMetadata } from "@nestjs/common"

export const REQUIRE_LANGUAGE_KEY = "require_language" as const

export const RequireLanguage = () => SetMetadata(REQUIRE_LANGUAGE_KEY, true)
