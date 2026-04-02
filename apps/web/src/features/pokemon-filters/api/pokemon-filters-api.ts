import {
  PokemonTypesResponseSchema,
  SearchPokemonQuery,
  SearchPokemonResponseSchema,
} from "@pokemon-wizard/shared";

import { apiClient } from "@shared/lib/api-client";

export async function fetchPokemonTypes() {
  const response = await apiClient.get("/types");
  return PokemonTypesResponseSchema.parse(response.data);
}

export async function fetchPokemonList(query: SearchPokemonQuery) {
  const response = await apiClient.get("/pokemon", {
    params: {
      type: query.type,
      size: query.size,
      cursor: query.cursor,
      limit: query.limit,
    },
  });

  return SearchPokemonResponseSchema.parse(response.data);
}
