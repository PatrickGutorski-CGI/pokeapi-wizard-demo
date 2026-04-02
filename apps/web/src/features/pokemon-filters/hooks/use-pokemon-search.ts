import {
  FilterCriteria,
  SearchPokemonQuerySchema,
} from "@pokemon-wizard/shared";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
  fetchPokemonList,
  fetchPokemonTypes,
} from "../api/pokemon-filters-api";

export const WIZARD_PAGE_SIZE = 12;

export function usePokemonTypes() {
  return useQuery({
    queryKey: ["pokemon-types"],
    queryFn: fetchPokemonTypes,
  });
}

export function usePokemonSearch(
  criteria: FilterCriteria,
  cursor = 0,
  limit = WIZARD_PAGE_SIZE,
) {
  const hasCriteria = Boolean(criteria.type || criteria.size);

  return useQuery({
    queryKey: ["pokemon-search", criteria, cursor, limit],
    queryFn: async () => {
      const query = SearchPokemonQuerySchema.parse({
        type: criteria.type,
        size: criteria.size,
        cursor,
        limit,
      });

      return fetchPokemonList(query);
    },
    enabled: hasCriteria,
    placeholderData: keepPreviousData,
  });
}
