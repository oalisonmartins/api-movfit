import { applyDecorators, SetMetadata } from "@nestjs/common"
import { ApiExtension } from "@nestjs/swagger"

export const IS_PUBLIC_KEY = "is_public" as const
export const PUBLIC_OPERATION_EXTENSION = "x-public" as const

export const IsPublic = () =>
  applyDecorators(SetMetadata(IS_PUBLIC_KEY, true), ApiExtension(PUBLIC_OPERATION_EXTENSION, true))
