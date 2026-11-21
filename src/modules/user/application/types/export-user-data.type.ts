import type { UserDataExport } from "../../domain/repositories/types/user-data-export.type"

export interface ExportUserDataOutput {
  exportedAt: Date
  data: UserDataExport
}
