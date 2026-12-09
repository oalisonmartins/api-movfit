import type { Page, Pagination } from "src/shared/types/page.type"

/** `fetched` vem de uma consulta com `limit + 1` itens: o item extra só indica que há próxima página. */
export const toPage = <T>(fetched: T[], { limit, offset }: Pagination): Page<T> => ({
  items: fetched.slice(0, limit),
  pagination: { limit, offset, hasMore: fetched.length > limit },
})
