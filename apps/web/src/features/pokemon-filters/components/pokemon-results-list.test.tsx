import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PokemonResultsList } from "./pokemon-results-list";

const baseProps = {
  items: [],
  selectedPokemonName: null,
  isInitialLoading: false,
  isPageFetching: false,
  cursor: 0,
  hasMore: false,
  onSelect: vi.fn(),
  onPreviousPage: vi.fn(),
  onNextPage: vi.fn(),
};

describe("PokemonResultsList", () => {
  it("renders fixed skeleton grid during page fetch without empty/error fallbacks", () => {
    render(<PokemonResultsList {...baseProps} isPageFetching />);

    expect(screen.getAllByTestId("pokemon-result-skeleton")).toHaveLength(12);
    expect(
      screen.queryByText("No Pokemon found for the current filter."),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders empty state only when not loading and not errored", () => {
    render(<PokemonResultsList {...baseProps} />);

    expect(
      screen.getByText("No Pokemon found for the current filter."),
    ).toBeInTheDocument();
  });
});
