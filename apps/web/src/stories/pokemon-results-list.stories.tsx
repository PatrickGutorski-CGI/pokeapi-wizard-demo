import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "storybook/test";

import { PokemonResultsList } from "@features/pokemon-filters";

const meta = {
  title: "Wizard/PokemonResultsList",
  component: PokemonResultsList,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Displays query results with loading, empty, and error states. Supports selection and pagination callbacks while keeping selected Pokemon highlighted.",
      },
    },
  },
  argTypes: {
    items: {
      description: "Current page of Pokemon results.",
      control: "object",
      table: { category: "State" },
    },
    selectedPokemonName: {
      description: "Name of the currently selected Pokemon from the result set.",
      control: "text",
      table: { category: "State" },
    },
    isInitialLoading: {
      description: "Shows initial skeleton loading state for the result area.",
      control: "boolean",
      table: { category: "State" },
    },
    isPageFetching: {
      description: "Shows page-fetch skeleton state during pagination updates.",
      control: "boolean",
      table: { category: "State" },
    },
    error: {
      description: "Optional translated error message for search failures.",
      control: "text",
      table: { category: "State" },
    },
    cursor: {
      description: "Current pagination cursor.",
      control: "number",
      table: { category: "State" },
    },
    hasMore: {
      description: "Enables the next-page control when true.",
      control: "boolean",
      table: { category: "State" },
    },
    onSelect: {
      description: "Called when a result card is selected.",
      control: false,
      table: { category: "Callbacks" },
    },
    onPreviousPage: {
      description: "Called when the Previous button is clicked.",
      control: false,
      table: { category: "Callbacks" },
    },
    onNextPage: {
      description: "Called when the Next button is clicked.",
      control: false,
      table: { category: "Callbacks" },
    },
    className: {
      description: "Optional layout class overrides for container usage.",
      control: "text",
      table: { category: "Layout" },
    },
  },
  args: {
    selectedPokemonName: "pikachu",
    isInitialLoading: false,
    isPageFetching: false,
    cursor: 0,
    hasMore: true,
    onSelect: fn(),
    onPreviousPage: fn(),
    onNextPage: fn(),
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
      {
        id: 6,
        name: "charizard",
        displayName: "Charizard",
        imageUrl: "https://img.example/charizard.png",
        types: ["fire", "flying"],
        heightDecimeters: 17,
        weightHectograms: 905,
        size: "large",
      },
    ],
  },
} satisfies Meta<typeof PokemonResultsList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Default populated state showing result rendering, selection callback invocation, and pagination controls.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await Promise.all([
      expect(canvas.getByText("Pikachu")).toBeInTheDocument(),
      expect(canvas.getByText("Charizard")).toBeInTheDocument(),
    ]);

    await userEvent.click(canvas.getByRole("button", { name: /Pikachu/i }));
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));

    await Promise.all([
      expect(canvas.getByRole("button", { name: "Previous" })).toBeDisabled(),
      expect(args.onSelect).toHaveBeenCalledWith("pikachu"),
      expect(args.onNextPage).toHaveBeenCalled(),
    ]);
  },
};
