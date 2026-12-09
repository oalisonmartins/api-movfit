import type { Page, Pagination } from "src/shared/types/page.type"

export const toPage = <T>(fetched: T[], { limit, offset }: Pagination): Page<T> => ({
  items: fetched.slice(0, limit),
  pagination: { limit, offset, hasMore: fetched.length > limit },
})
