import { describe, expect, it } from "bun:test";

import {
  createPokeApiFetch,
  createPokeApiService,
  PokeApiNetworkError,
} from "./pokeapi";

function createResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function createMockFetch(routes: Record<string, Response>) {
  return async (input: RequestInfo | URL) => {
    const url = typeof input === "string" ? input : input.toString();
    const route = routes[url];

    if (!route) {
      return createResponse({ message: `Missing mock for ${url}` }, 404);
    }

    return route;
  };
}

describe("createPokeApiService", () => {
  it("filters by type and size with normalized pagination", async () => {
    const fetchImpl = createMockFetch({
      "https://pokeapi.co/api/v2/type/fire": createResponse({
        pokemon: [
          { pokemon: { name: "charmander", url: "https://pokeapi.co/api/v2/pokemon/4/" } },
          { pokemon: { name: "onix", url: "https://pokeapi.co/api/v2/pokemon/95/" } },
        ],
      }),
      "https://pokeapi.co/api/v2/pokemon/charmander": createResponse({
        id: 4,
        name: "charmander",
        height: 6,
        weight: 85,
        types: [{ type: { name: "fire" } }],
        abilities: [{ ability: { name: "blaze" } }],
        stats: [{ base_stat: 39, stat: { name: "hp" } }],
        sprites: {
          front_default: "https://img.example/charmander.png",
          other: {
            "official-artwork": {
              front_default: "https://img.example/charmander-art.png",
            },
          },
        },
      }),
      "https://pokeapi.co/api/v2/pokemon/onix": createResponse({
        id: 95,
        name: "onix",
        height: 88,
        weight: 2100,
        types: [{ type: { name: "rock" } }, { type: { name: "ground" } }],
        abilities: [{ ability: { name: "rock-head" } }],
        stats: [{ base_stat: 35, stat: { name: "hp" } }],
        sprites: {
          front_default: "https://img.example/onix.png",
          other: {
            "official-artwork": {
              front_default: "https://img.example/onix-art.png",
            },
          },
        },
      }),
    });

    const service = createPokeApiService({
      fetchImpl,
      cacheTtlMs: 60_000,
      maxConcurrency: 2,
      listScanLimit: 10,
    });

    const result = await service.searchPokemon({
      type: "fire",
      size: "large",
      cursor: 0,
      limit: 20,
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toBeDefined();
    expect(result.items[0]!.name).toBe("onix");
    expect(result.items[0]!.size).toBe("large");
    expect(result.total).toBe(1);
    expect(result.nextCursor).toBeNull();
  });

  it("maps detail payload into normalized shape", async () => {
    const fetchImpl = createMockFetch({
      "https://pokeapi.co/api/v2/pokemon/pikachu": createResponse({
        id: 25,
        name: "pikachu",
        height: 4,
        weight: 60,
        types: [{ type: { name: "electric" } }],
        abilities: [{ ability: { name: "static" } }, { ability: { name: "lightning-rod" } }],
        stats: [{ base_stat: 35, stat: { name: "hp" } }],
        sprites: {
          front_default: null,
          other: {
            "official-artwork": {
              front_default: "https://img.example/pikachu-art.png",
            },
          },
        },
      }),
    });

    const service = createPokeApiService({ fetchImpl });
    const details = await service.getPokemonDetails("Pikachu");

    expect(details.name).toBe("pikachu");
    expect(details.displayName).toBe("Pikachu");
    expect(details.size).toBe("small");
    expect(details.imageUrl).toBe("https://img.example/pikachu-art.png");
    expect(details.abilities).toEqual(["static", "lightning-rod"]);
  });

  it("wraps upstream network errors in PokeApiNetworkError", async () => {
    const service = createPokeApiService({
      fetchImpl: async () => {
        throw new Error("unable to get local issuer certificate");
      },
    });

    await expect(service.getTypes()).rejects.toBeInstanceOf(PokeApiNetworkError);
  });
});

describe("createPokeApiFetch", () => {
  it("sets rejectUnauthorized=false in development mode", async () => {
    const originalFetch = globalThis.fetch;
    let capturedInit: RequestInit | undefined;

    globalThis.fetch = ((_: RequestInfo | URL, init?: RequestInit) => {
      capturedInit = init;
      return Promise.resolve(createResponse({ ok: true }));
    }) as typeof fetch;

    try {
      const fetchImpl = createPokeApiFetch("development");
      await fetchImpl("https://pokeapi.co/api/v2/type");

      const tls = (capturedInit as RequestInit & { tls?: { rejectUnauthorized?: boolean } })
        .tls;
      expect(tls?.rejectUnauthorized).toBe(false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("does not force tls override in production mode", async () => {
    const originalFetch = globalThis.fetch;
    let capturedInit: RequestInit | undefined;

    globalThis.fetch = ((_: RequestInfo | URL, init?: RequestInit) => {
      capturedInit = init;
      return Promise.resolve(createResponse({ ok: true }));
    }) as typeof fetch;

    try {
      const fetchImpl = createPokeApiFetch("production");
      await fetchImpl("https://pokeapi.co/api/v2/type");
      expect(capturedInit).toBeUndefined();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
