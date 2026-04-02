import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "storybook/test";

import { SavedFilterSelector } from "@features/pokemon-filters";

const meta = {
  title: "Wizard/SavedFilterSelector",
  component: SavedFilterSelector,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Lets users choose a saved filter and either reuse it directly or copy it into a new draft state.",
      },
    },
  },
  argTypes: {
    savedFilters: {
      description: "List of saved filter entries available in the select control.",
      control: "object",
      table: { category: "State" },
    },
    selectedFilterId: {
      description: "Currently selected saved filter id.",
      control: "text",
      table: { category: "State" },
    },
    validationError: {
      description: "Optional inline validation message for invalid selection flows.",
      control: "text",
      table: { category: "State" },
    },
    onSelectFilter: {
      description: "Called when the select value changes.",
      control: false,
      table: { category: "Callbacks" },
    },
    onReuseFilter: {
      description: "Called when Reuse Selected is clicked.",
      control: false,
      table: { category: "Callbacks" },
    },
    onCopyFilter: {
      description: "Called when Copy to New is clicked.",
      control: false,
      table: { category: "Callbacks" },
    },
  },
  args: {
    selectedFilterId: "1",
    savedFilters: [
      {
        id: "1",
        name: "Fire Team",
        criteria: { type: "fire", size: "small" },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "2",
        name: "Large Water",
        criteria: { type: "water", size: "large" },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    onSelectFilter: fn(),
    onReuseFilter: fn(),
    onCopyFilter: fn(),
  },
} satisfies Meta<typeof SavedFilterSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Default selectable state demonstrating filter selection plus reuse and copy callback actions.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await Promise.all([
      expect(
        canvas.getByRole("combobox", { name: "Saved Filter" }),
      ).toBeInTheDocument(),
      expect(
        canvas.getByRole("button", { name: "Reuse Selected" }),
      ).toBeEnabled(),
      expect(canvas.getByRole("button", { name: "Copy to New" })).toBeEnabled(),
    ]);

    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: "Saved Filter" }),
      "2",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Reuse Selected" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Copy to New" }));

    await Promise.all([
      expect(args.onSelectFilter).toHaveBeenCalledWith("2"),
      expect(args.onReuseFilter).toHaveBeenCalled(),
      expect(args.onCopyFilter).toHaveBeenCalled(),
    ]);
  },
};
