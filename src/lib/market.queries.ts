import { queryOptions } from '@tanstack/react-query';
import { getCatalog } from './market.functions';
export const catalogQueryOptions = (search: { q: string; ward: string; category: string }) => queryOptions({
  queryKey: ['market-catalog', search],
  queryFn: () => getCatalog({ data: search }),
  staleTime: 30_000,
});
