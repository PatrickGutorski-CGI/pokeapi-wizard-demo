import {
  PokemonDetailsSchema,
  PokemonListItemSchema,
  PokemonSize,
  SearchPokemonQuery,
  SearchPokemonResponse,
  SearchPokemonResponseSchema,
  sizeFromHeight,
} from "@pokemon-wizard/shared";
import { z } from "zod";

import { TTLCache } from "./cache";
import { mapWithConcurrency } from "./concurrency";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/";
const DEFAULT_LIST_SCAN_LIMIT = 251;

const NamedResourceSchema = z.object({
  name: z.string().min(1),
  url: z.url(),
});

const TypeListSchema = z.object({
  results: z.array(NamedResourceSchema),
});

const TypeDetailSchema = z.object({
  pokemon: z.array(
    z.object({
      pokemon: NamedResourceSchema,
    }),
  ),
});

const PokemonListSchema = z.object({
  results: z.array(NamedResourceSchema),
});

const PokemonDetailSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  height: z.number().int().nonnegative(),
  weight: z.number().int().nonnegative(),
  types: z.array(
    z.object({
      type: z.object({
        name: z.string().min(1),
      }),
    }),
  ),
  abilities: z.array(
    z.object({
      ability: z.object({
        name: z.string().min(1),
      }),
    }),
  ),
  stats: z.array(
    z.object({
      base_stat: z.number().int().nonnegative(),
      stat: z.object({
        name: z.string().min(1),
      }),
    }),
  ),
  sprites: z.looseObject({
    front_default: z.url().nullable().optional(),
    other: z
      .object({
        "official-artwork": z
          .object({
            front_default: z.url().nullable().optional(),
          })
          .optional(),
      })
      .optional(),
  }),
});

export interface PokeApiService {
  getTypes(): Promise<string[]>;
  searchPokemon(query: SearchPokemonQuery): Promise<SearchPokemonResponse>;
  getPokemonDetails(name: string): Promise<z.infer<typeof PokemonDetailsSchema>>;
}

export type FetchImpl = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

interface CreatePokeApiServiceOptions {
  fetchImpl?: FetchImpl;
  cacheTtlMs?: number;
  maxConcurrency?: number;
  listScanLimit?: number;
}

export class PokeApiHttpError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`PokeAPI request failed (${status}) for ${url}`);
  }
}

export class PokeApiNetworkError extends Error {
  constructor(
    readonly url: string,
    readonly reason: unknown,
  ) {
    super(`PokeAPI network request failed for ${url}`);
  }
}

type BunTlsRequestInit = RequestInit & {
  tls?: {
    rejectUnauthorized?: boolean;
  };
};

export function createPokeApiFetch(env: string | undefined = process.env.NODE_ENV): FetchImpl {
  const isDevelopment = env === "development";

  return (input: RequestInfo | URL, init?: RequestInit) => {
    const requestInit = isDevelopment
      ? ({ ...(init ?? {}), tls: { rejectUnauthorized: false } } as BunTlsRequestInit)
      : init;

    return fetch(input, requestInit);
  };
}

class DefaultPokeApiService implements PokeApiService {
  private readonly detailCache: TTLCache<z.infer<typeof PokemonDetailsSchema>>;
  private readonly typesCache: TTLCache<string[]>;
  private readonly typeMembersCache: TTLCache<string[]>;
  private readonly defaultNamesCache: TTLCache<string[]>;

  constructor(private readonly options: Required<CreatePokeApiServiceOptions>) {
    this.detailCache = new TTLCache(options.cacheTtlMs);
    this.typesCache = new TTLCache(options.cacheTtlMs);
    this.typeMembersCache = new TTLCache(options.cacheTtlMs);
    this.defaultNamesCache = new TTLCache(options.cacheTtlMs);
  }

  async getTypes(): Promise<string[]> {
    const cacheKey = "types";
    const cached = this.typesCache.get(cacheKey);

    if (cached) {
      return cached;
    }

    const payload = await this.fetchJson("type", TypeListSchema);
    const types = payload.results.map((entry) => entry.name).sort((a, b) => a.localeCompare(b));
    this.typesCache.set(cacheKey, types);

    return types;
  }

  async searchPokemon(query: SearchPokemonQuery): Promise<SearchPokemonResponse> {
    const candidateNames = query.type
      ? await this.getNamesByType(query.type)
      : await this.getDefaultNames();

    const uniqueNames = Array.from(new Set(candidateNames));

    const details = await mapWithConcurrency(
      uniqueNames,
      this.options.maxConcurrency,
      async (name) => this.getPokemonDetails(name),
    );

    const sizeFiltered = query.size
      ? details.filter((pokemon) => pokemon.size === query.size)
      : details;

    const total = sizeFiltered.length;
    const start = Math.min(query.cursor, total);
    const end = Math.min(start + query.limit, total);
    const items = sizeFiltered.slice(start, end).map((pokemon) =>
      PokemonListItemSchema.parse({
        id: pokemon.id,
        name: pokemon.name,
        displayName: pokemon.displayName,
        imageUrl: pokemon.imageUrl,
        types: pokemon.types,
        heightDecimeters: pokemon.heightDecimeters,
        weightHectograms: pokemon.weightHectograms,
        size: pokemon.size,
      }),
    );

    const nextCursor = end < total ? end : null;

    return SearchPokemonResponseSchema.parse({
      items,
      cursor: start,
      nextCursor,
      total,
      hasMore: nextCursor !== null,
    });
  }

  async getPokemonDetails(name: string): Promise<z.infer<typeof PokemonDetailsSchema>> {
    const normalizedName = name.toLowerCase();
    const cached = this.detailCache.get(normalizedName);

    if (cached) {
      return cached;
    }

    const payload = await this.fetchJson(`pokemon/${normalizedName}`, PokemonDetailSchema);
    const details = this.normalizePokemon(payload);
    this.detailCache.set(normalizedName, details);

    return details;
  }

  private async getNamesByType(type: string): Promise<string[]> {
    const normalizedType = type.toLowerCase();
    const cached = this.typeMembersCache.get(normalizedType);

    if (cached) {
      return cached;
    }

    const payload = await this.fetchJson(`type/${normalizedType}`, TypeDetailSchema);
    const names = payload.pokemon.map((entry) => entry.pokemon.name);
    this.typeMembersCache.set(normalizedType, names);

    return names;
  }

  private async getDefaultNames(): Promise<string[]> {
    const cacheKey = "default-list";
    const cached = this.defaultNamesCache.get(cacheKey);

    if (cached) {
      return cached;
    }

    const payload = await this.fetchJson(
      `pokemon?offset=0&limit=${this.options.listScanLimit}`,
      PokemonListSchema,
    );
    const names = payload.results.map((entry) => entry.name);
    this.defaultNamesCache.set(cacheKey, names);

    return names;
  }

  private normalizePokemon(payload: z.infer<typeof PokemonDetailSchema>) {
    const imageUrl =
      payload.sprites.other?.["official-artwork"]?.front_default ??
      payload.sprites.front_default ??
      null;

    return PokemonDetailsSchema.parse({
      id: payload.id,
      name: payload.name,
      displayName: toDisplayName(payload.name),
      imageUrl,
      types: payload.types.map((entry) => entry.type.name),
      size: sizeFromHeight(payload.height),
      heightDecimeters: payload.height,
      weightHectograms: payload.weight,
      abilities: payload.abilities.map((entry) => entry.ability.name),
      stats: payload.stats.map((entry) => ({
        name: entry.stat.name,
        value: entry.base_stat,
      })),
    });
  }

  private async fetchJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const url = new URL(path, POKEAPI_BASE_URL);
    let response: Response;

    try {
      response = await this.options.fetchImpl(url);
    } catch (error) {
      throw new PokeApiNetworkError(url.toString(), error);
    }

    if (!response.ok) {
      throw new PokeApiHttpError(response.status, url.toString());
    }

    const json = await response.json();
    return schema.parse(json);
  }
}

export function createPokeApiService(
  options: CreatePokeApiServiceOptions = {},
): PokeApiService {
  return new DefaultPokeApiService({
    fetchImpl: options.fetchImpl ?? createPokeApiFetch(),
    cacheTtlMs: options.cacheTtlMs ?? 5 * 60 * 1000,
    maxConcurrency: options.maxConcurrency ?? 8,
    listScanLimit: options.listScanLimit ?? DEFAULT_LIST_SCAN_LIMIT,
  });
}

export function toDisplayName(value: string): string {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function matchesSize(heightDecimeters: number, expectedSize?: PokemonSize): boolean {
  if (!expectedSize) {
    return true;
  }

  return sizeFromHeight(heightDecimeters) === expectedSize;
}
