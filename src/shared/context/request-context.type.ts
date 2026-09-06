import { ClsStore } from "nestjs-cls"

export interface RequestContextStorage extends ClsStore {
  userId: string
  timezone: string
  language: string
  locale: string
}
