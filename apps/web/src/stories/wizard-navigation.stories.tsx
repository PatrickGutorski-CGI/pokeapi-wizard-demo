import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "storybook/test";

import { WizardNavigation } from "@features/wizard-flow";

const meta = {
  title: "Wizard/WizardNavigation",
  component: WizardNavigation,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Reusable navigation footer for wizard steps. It controls back/next visibility and enablement and can show validation feedback inline.",
      },
    },
  },
  argTypes: {
    canGoNext: {
      description: "Enables the next button when true and onNext is present.",
      control: "boolean",
      table: { category: "State" },
    },
    validationError: {
      description: "Optional inline error message shown below the actions.",
      control: "text",
      table: { category: "State" },
    },
    nextLabel: {
      description: "Optional label override for the next action button.",
      control: "text",
      table: { category: "State" },
    },
    showBack: {
      description: "Controls whether the back button is rendered.",
      control: "boolean",
      table: { category: "State" },
    },
    showNext: {
      description: "Controls whether the next button is rendered.",
      control: "boolean",
      table: { category: "State" },
    },
    onBack: {
      description: "Invoked when the back button is clicked.",
      control: false,
      table: { category: "Callbacks" },
    },
    onNext: {
      description: "Invoked when the next button is clicked.",
      control: false,
      table: { category: "Callbacks" },
    },
  },
  args: {
    canGoNext: true,
    onBack: fn(),
    onNext: fn(),
    nextLabel: "Continue to Details",
  },
} satisfies Meta<typeof WizardNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Interactive happy-path navigation state where both back and next are visible and clickable.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    const backButton = canvas.getByRole("button", { name: "Back" });
    const nextButton = canvas.getByRole("button", {
      name: "Continue to Details",
    });

    await Promise.all([
      expect(backButton).toBeInTheDocument(),
      expect(nextButton).toBeInTheDocument(),
    ]);

    await userEvent.click(backButton);
    await userEvent.click(nextButton);

    await Promise.all([
      expect(args.onBack).toHaveBeenCalled(),
      expect(args.onNext).toHaveBeenCalled(),
    ]);
  },
};

export const Blocked: Story = {
  args: {
    canGoNext: false,
    validationError: "Select a Pokemon before continuing.",
  },
  parameters: {
    docs: {
      description: {
        story:
          "Blocked state where validation feedback is visible and next navigation is disabled.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await Promise.all([
      expect(canvas.getByRole("alert")).toHaveTextContent(
        "Select a Pokemon before continuing.",
      ),
      expect(canvas.getByRole("button", { name: "Back" })).toBeEnabled(),
      expect(
        canvas.getByRole("button", { name: "Continue to Details" }),
      ).toBeDisabled(),
    ]);
  },
};
