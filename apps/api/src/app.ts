import {
  ErrorResponseSchema,
  PokemonDetailsSchema,
  PokemonTypesResponseSchema,
  SearchPokemonQuerySchema,
} from "@pokemon-wizard/shared";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";

import {
  createPokeApiService,
  PokeApiHttpError,
  PokeApiNetworkError,
  type PokeApiService,
} from "./lib/pokeapi";

export function createApp(service: PokeApiService = createPokeApiService()) {
  const app = new Hono();

  app.use("*", cors());

  app.get("/health", (c) => c.json({ status: "ok" }));

  app.get("/api/types", async (c) => {
    const types = await service.getTypes();
    return c.json(PokemonTypesResponseSchema.parse({ types }));
  });

  app.get("/api/pokemon", async (c) => {
    const queryParse = SearchPokemonQuerySchema.safeParse({
      type: c.req.query("type") ?? undefined,
      size: c.req.query("size") ?? undefined,
      cursor: c.req.query("cursor") ?? undefined,
      limit: c.req.query("limit") ?? undefined,
    });

    if (!queryParse.success) {
      return c.json(
        ErrorResponseSchema.parse({
          error: z.prettifyError(queryParse.error),
        }),
        400,
      );
    }

    const payload = await service.searchPokemon(queryParse.data);
    return c.json(payload);
  });

  app.get("/api/pokemon/:name", async (c) => {
    const name = c.req.param("name");
    const payload = await service.getPokemonDetails(name);
    return c.json(PokemonDetailsSchema.parse(payload));
  });

  app.onError((error, c) => {
    if (error instanceof PokeApiHttpError) {
      const status = error.status === 404 ? 404 : 502;
      return c.json(
        ErrorResponseSchema.parse({
          error: error.message,
        }),
        status,
      );
    }

    if (error instanceof PokeApiNetworkError) {
      return c.json(
        ErrorResponseSchema.parse({
          error:
            "Upstream PokeAPI network/TLS error. In development, ensure NODE_ENV=development for TLS bypass.",
        }),
        502,
      );
    }

    if (error instanceof z.ZodError) {
      return c.json(
        ErrorResponseSchema.parse({
          error: z.prettifyError(error),
        }),
        400,
      );
    }

    console.error(error);
    return c.json(
      ErrorResponseSchema.parse({
        error: "Unexpected server error.",
      }),
      500,
    );
  });

  return app;
}
