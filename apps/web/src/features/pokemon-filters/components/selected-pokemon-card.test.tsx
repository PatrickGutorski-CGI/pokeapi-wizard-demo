import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SelectedPokemonCard } from "./selected-pokemon-card";

describe("SelectedPokemonCard", () => {
  it("renders placeholder when there is no selected pokemon", () => {
    render(<SelectedPokemonCard selectedPokemon={null} />);

    expect(screen.getByText("No Pokemon selected yet.")).toBeInTheDocument();
  });

  it("renders selected pokemon summary when selection exists", () => {
    render(
      <SelectedPokemonCard
        selectedPokemon={{
          displayName: "Pikachu",
          types: ["electric"],
          size: "small",
        }}
      />,
    );

    expect(screen.getByText("Pikachu")).toBeInTheDocument();
    expect(screen.getByText("electric | small")).toBeInTheDocument();
  });
});
