import { DEFAULT_PAGE_SIZE } from "src/shared/constants/pagination.constants"
import type { Pagination } from "src/shared/types/page.type"

export const resolvePagination = ({ limit, offset }: Partial<Pagination>): Pagination => ({
  limit: limit ?? DEFAULT_PAGE_SIZE,
  offset: offset ?? 0,
})
