import type { PaginationMeta } from '../../shared/types/pagination'

export function toOffset(page: number, pageSize: number) {
  return (page - 1) * pageSize
}

export function buildPaginationMeta(
  page: number,
  pageSize: number,
  total: number,
): PaginationMeta {
  return {
    page,
    pageSize,
    total,
    totalPages: pageSize > 0 ? Math.ceil(total / pageSize) : 0,
  }
}
