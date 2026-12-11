import type { ExportUserDataOutput } from "../../application/types/export-user-data.type"
import type { UserDataExport } from "../../domain/repositories/types/user-data-export.type"

const EXPORT_FORMAT_VERSION = 2

export interface UserDataExportHttpResponse {
  formatVersion: number
  exportedAt: Date
  data: UserDataExport
}

export class UserDataExportPresenter {
  static toHttp({ exportedAt, data }: ExportUserDataOutput): UserDataExportHttpResponse {
    return {
      formatVersion: EXPORT_FORMAT_VERSION,
      exportedAt,
      data,
    }
  }
}
