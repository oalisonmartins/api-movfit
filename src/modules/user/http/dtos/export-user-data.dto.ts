import { ApiProperty } from "@nestjs/swagger"
import type { UserDataExport } from "../../domain/repositories/types/user-data-export.type"

export class ExportUserDataResponseDto {
  formatVersion!: number
  exportedAt!: Date
  @ApiProperty({
    description: "Dados do usuário: conta, perfil, preferências, metas e históricos",
    type: "object",
    additionalProperties: true,
  })
  data!: UserDataExport
}
