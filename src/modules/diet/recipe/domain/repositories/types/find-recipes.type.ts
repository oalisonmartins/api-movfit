import type { Pagination } from "src/shared/types/page.type"

export interface FindRecipesRepositoryInput {
  language: string
  userId: string
  isArchived: boolean
  page?: Pagination
}
