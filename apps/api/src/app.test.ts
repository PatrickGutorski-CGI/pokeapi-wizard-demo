import type { PokemonDetails, SearchPokemonQuery, SearchPokemonResponse } from "@pokemon-wizard/shared";
import { describe, expect, it } from "bun:test";

import { createApp } from "./app";
import { PokeApiNetworkError, type PokeApiService } from "./lib/pokeapi";

const testPokemon: PokemonDetails = {
  id: 1,
  name: "bulbasaur",
  displayName: "Bulbasaur",
  imageUrl: "https://img.example/bulbasaur.png",
  types: ["grass", "poison"],
  size: "small",
  heightDecimeters: 7,
  weightHectograms: 69,
  abilities: ["overgrow"],
  stats: [{ name: "hp", value: 45 }],
};

describe("createApp", () => {
  it("returns 400 for invalid filter query", async () => {
    const service: PokeApiService = {
      getTypes: async () => ["grass", "fire"],
      searchPokemon: async () => ({
        items: [],
        cursor: 0,
        nextCursor: null,
        total: 0,
        hasMore: false,
      }),
      getPokemonDetails: async () => testPokemon,
    };

    const app = createApp(service);
    const response = await app.request("http://localhost/api/pokemon?size=massive");

    expect(response.status).toBe(400);
    const payload = await response.json();
    expect(payload.error).toContain("Invalid option");
  });

  it("passes validated query to service", async () => {
    let capturedQuery: SearchPokemonQuery | undefined;

    const service: PokeApiService = {
      getTypes: async () => ["grass", "fire"],
      searchPokemon: async (query) => {
        capturedQuery = query;

        const result: SearchPokemonResponse = {
          items: [
            {
              id: 1,
              name: "bulbasaur",
              displayName: "Bulbasaur",
              imageUrl: "https://img.example/bulbasaur.png",
              types: ["grass", "poison"],
              heightDecimeters: 7,
              weightHectograms: 69,
              size: "small",
            },
          ],
          cursor: 0,
          nextCursor: null,
          total: 1,
          hasMore: false,
        };

        return result;
      },
      getPokemonDetails: async () => testPokemon,
    };

    const app = createApp(service);
    const response = await app.request("http://localhost/api/pokemon?size=small&limit=5");

    expect(response.status).toBe(200);
    expect(capturedQuery).toEqual({ size: "small", cursor: 0, limit: 5 });
  });

  it("returns pokemon details endpoint", async () => {
    const service: PokeApiService = {
      getTypes: async () => ["grass", "fire"],
      searchPokemon: async () => ({
        items: [],
        cursor: 0,
        nextCursor: null,
        total: 0,
        hasMore: false,
      }),
      getPokemonDetails: async (name) => ({
        ...testPokemon,
        name: name.toLowerCase(),
      }),
    };

    const app = createApp(service);
    const response = await app.request("http://localhost/api/pokemon/Pikachu");

    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.name).toBe("pikachu");
  });

  it("returns 502 for upstream network/tls failures", async () => {
    const service: PokeApiService = {
      getTypes: async () => {
        throw new PokeApiNetworkError(
          "https://pokeapi.co/api/v2/type",
          new Error("unable to get local issuer certificate"),
        );
      },
      searchPokemon: async () => ({
        items: [],
        cursor: 0,
        nextCursor: null,
        total: 0,
        hasMore: false,
      }),
      getPokemonDetails: async () => testPokemon,
    };

    const app = createApp(service);
    const response = await app.request("http://localhost/api/types");

    expect(response.status).toBe(502);
    const payload = await response.json();
    expect(payload.error).toContain("network/TLS error");
  });
});
