import { PokemonDetails } from "@pokemon-wizard/shared";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { StepTwoWizardPage } from "./step-two-wizard-page";

type MockDetailsQueryState = {
  data?: PokemonDetails;
  error: Error | null;
  isPending: boolean;
  isFetching: boolean;
};

const details: PokemonDetails = {
  id: 25,
  name: "pikachu",
  displayName: "Pikachu",
  imageUrl: "https://img.example/pikachu.png",
  types: ["electric"],
  size: "small",
  heightDecimeters: 4,
  weightHectograms: 60,
  abilities: ["static", "lightning-rod"],
  stats: [
    { name: "hp", value: 35 },
    { name: "attack", value: 55 },
  ],
};

let queryState: MockDetailsQueryState;

vi.mock("@features/wizard-flow", () => ({
  useWizardNavigation: () => ({
    goBack: vi.fn(),
  }),
  useWizardFlowStore: (
    selector: (state: { selectedPokemonName: string | null }) => unknown,
  ) => selector({ selectedPokemonName: "pikachu" }),
  WizardNavigation: () => <div data-testid="wizard-navigation" />,
}));

vi.mock("../hooks/use-pokemon-details", () => ({
  usePokemonDetails: () => queryState,
}));

describe("StepTwoWizardPage", () => {
  beforeEach(() => {
    queryState = {
      data: undefined,
      error: null,
      isPending: false,
      isFetching: false,
    };
  });

  it("shows blocking loading state while details query is pending", () => {
    queryState = {
      data: undefined,
      error: null,
      isPending: true,
      isFetching: true,
    };

    render(<StepTwoWizardPage />);

    expect(screen.getByText("Loading details...")).toBeInTheDocument();
    expect(screen.queryByText("Pikachu")).not.toBeInTheDocument();
  });

  it("keeps details visible during background refetch and suppresses stale refetch errors", () => {
    queryState = {
      data: details,
      error: null,
      isPending: false,
      isFetching: false,
    };

    const { rerender } = render(<StepTwoWizardPage />);

    expect(screen.getByText("Pikachu")).toBeInTheDocument();
    expect(screen.queryByText("Loading details...")).not.toBeInTheDocument();

    queryState = {
      data: details,
      error: new Error("Temporary refetch failure"),
      isPending: false,
      isFetching: true,
    };

    rerender(<StepTwoWizardPage />);

    expect(screen.getByText("Pikachu")).toBeInTheDocument();
    expect(screen.queryByText("Loading details...")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
