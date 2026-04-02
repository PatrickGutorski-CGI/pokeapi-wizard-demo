import { PokemonDetailsSchema } from "@pokemon-wizard/shared";

import { apiClient } from "@shared/lib/api-client";

export async function fetchPokemonDetails(name: string) {
  const response = await apiClient.get(`/pokemon/${name}`);
  return PokemonDetailsSchema.parse(response.data);
}
