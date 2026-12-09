import type { Pagination } from "src/shared/types/page.type"

export interface GetRecipesInput extends Partial<Pagination> {
  isArchived?: boolean
}
