import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";

import { PokemonDetailsCard } from "@features/pokemon-details";

const meta = {
  title: "Wizard/PokemonDetailsCard",
  component: PokemonDetailsCard,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Step-two details card that switches between loading, error, and resolved Pokemon details states.",
      },
    },
  },
  argTypes: {
    pokemon: {
      description: "Resolved Pokemon details payload shown when available.",
      control: "object",
      table: { category: "State" },
    },
    isLoading: {
      description: "Displays the blocking details loading message.",
      control: "boolean",
      table: { category: "State" },
    },
    error: {
      description: "Optional translated details error message.",
      control: "text",
      table: { category: "State" },
    },
  },
  args: {
    isLoading: false,
    pokemon: {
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
    },
  },
} satisfies Meta<typeof PokemonDetailsCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Resolved default state that demonstrates primary details fields, abilities, and base stat rendering.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await Promise.all([
      expect(canvas.getByText("Step 2: Pokemon Details")).toBeInTheDocument(),
      expect(canvas.getByRole("img", { name: "Pikachu" })).toBeInTheDocument(),
      expect(canvas.getByText("Pikachu")).toBeInTheDocument(),
      expect(canvas.getByText("electric | small")).toBeInTheDocument(),
      expect(
        canvas.getByText("Height: 4 dm | Weight: 60 hg"),
      ).toBeInTheDocument(),
      expect(canvas.getByText("Abilities")).toBeInTheDocument(),
      expect(canvas.getByText("static, lightning-rod")).toBeInTheDocument(),
      expect(canvas.getByText("hp: 35")).toBeInTheDocument(),
      expect(canvas.getByText("attack: 55")).toBeInTheDocument(),
    ]);
  },
};
