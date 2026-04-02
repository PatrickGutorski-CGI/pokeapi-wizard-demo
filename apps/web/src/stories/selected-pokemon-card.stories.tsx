import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";

import { SelectedPokemonCard } from "@features/pokemon-filters";

const meta = {
  title: "Wizard/SelectedPokemonCard",
  component: SelectedPokemonCard,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Compact summary card for the currently selected Pokemon in step one. Renders an explicit placeholder when no selection exists.",
      },
    },
  },
  argTypes: {
    selectedPokemon: {
      description:
        "Selected Pokemon summary containing display name, types, and optional size. Set to null for the empty placeholder state.",
      control: "object",
      table: { category: "State" },
    },
  },
} satisfies Meta<typeof SelectedPokemonCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: {
    selectedPokemon: null,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Placeholder state shown before a Pokemon is selected from the result list.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await Promise.all([
      expect(canvas.getByText("No Pokemon selected yet.")).toBeInTheDocument(),
    ]);
  },
};

export const Selected: Story = {
  args: {
    selectedPokemon: {
      displayName: "Pikachu",
      types: ["electric"],
      size: "small",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Selected state showing the Pokemon summary details that feed step-two navigation.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await Promise.all([
      expect(canvas.getByText("Pikachu")).toBeInTheDocument(),
      expect(canvas.getByText("electric | small")).toBeInTheDocument(),
    ]);
  },
};
