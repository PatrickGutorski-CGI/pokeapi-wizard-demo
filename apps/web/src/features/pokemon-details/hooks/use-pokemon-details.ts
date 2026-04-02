import { useQuery } from "@tanstack/react-query";

import { fetchPokemonDetails } from "../api/pokemon-details-api";

export function usePokemonDetails(name: string | null) {
  return useQuery({
    queryKey: ["pokemon-details", name] as const,
    queryFn: ({ queryKey }) => {
      const [, pokemonName] = queryKey;
      if (!pokemonName) {
        throw new Error("Pokemon name is required");
      }

      return fetchPokemonDetails(pokemonName);
    },
    enabled: Boolean(name),
  });
}
