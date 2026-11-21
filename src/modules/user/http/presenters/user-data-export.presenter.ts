import type { ExportUserDataOutput } from "../../application/types/export-user-data.type"

const EXPORT_FORMAT_VERSION = 1

export class UserDataExportPresenter {
  static toHttp({ exportedAt, data }: ExportUserDataOutput) {
    return {
      formatVersion: EXPORT_FORMAT_VERSION,
      exportedAt: exportedAt.toISOString(),
      ...data,
    }
  }
}
