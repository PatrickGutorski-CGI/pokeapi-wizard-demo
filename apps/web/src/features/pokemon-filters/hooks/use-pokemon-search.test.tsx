import { ReactNode } from "react";
import { SearchPokemonResponse } from "@pokemon-wizard/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { usePokemonSearch } from "./use-pokemon-search";
import { server } from "@test/msw-server";

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
}

describe("usePokemonSearch", () => {
  it("stays idle when criteria is empty", () => {
    const { result } = renderHook(() => usePokemonSearch({}), {
      wrapper: createWrapper(),
    });

    expect(result.current.fetchStatus).toBe("idle");
    expect(result.current.data).toBeUndefined();
  });

  it("returns filtered pokemon from api", async () => {
    const payload: SearchPokemonResponse = {
      items: [
        {
          id: 25,
          name: "pikachu",
          displayName: "Pikachu",
          imageUrl: "https://img.example/pikachu.png",
          types: ["electric"],
          heightDecimeters: 4,
          weightHectograms: 60,
          size: "small",
        },
      ],
      cursor: 0,
      nextCursor: null,
      total: 1,
      hasMore: false,
    };

    server.use(
      http.get("http://localhost:3001/api/pokemon", () =>
        HttpResponse.json(payload),
      ),
    );

    const { result } = renderHook(
      () => usePokemonSearch({ size: "small" }, 0, 12),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.items[0]).toBeDefined();
    expect(result.current.data?.items[0]!.name).toBe("pikachu");
  });
});
