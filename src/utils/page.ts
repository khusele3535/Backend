export type Paginated<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
};

export function toPage<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): Paginated<T> {
  const pages = Math.ceil(total / limit);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      pages,
      hasNext: page < pages,
      hasPrev: page > 1,
    },
  };
}