import type { Meta, StoryObj } from "@storybook/react";
import { PokemonDetails } from "@pokemon-wizard/shared";
import { delay, http, HttpResponse } from "msw";
import { expect, waitFor, within } from "storybook/test";

import { StepTwoWizardPage } from "@features/pokemon-details";

import { prepareWizardStoryState, WizardStoryHarness } from "./wizard-story-harness";

const API_BASE_URL = "http://localhost:3001/api";

const pikachuDetails: PokemonDetails = {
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

const meta = {
  title: "Wizard/Pages/StepTwoWizardPage",
  component: StepTwoWizardPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Full step-two wizard screen that loads and renders Pokemon details based on the selected Pokemon in wizard state. This story uses a harness and MSW mocks for deterministic query behavior.",
      },
    },
  },
} satisfies Meta<typeof StepTwoWizardPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  render: () => {
    prepareWizardStoryState({ selectedPokemonName: "pikachu" });
    return <WizardStoryHarness initialPath="/wizard/step-2" />;
  },
  parameters: {
    docs: {
      description: {
        story:
          "Successful details load flow showing initial pending state and resolved Pokemon details content.",
      },
    },
    msw: {
      handlers: [
        http.get(`${API_BASE_URL}/pokemon/:name`, async ({ params }) => {
          await delay(120);

          if (params.name !== "pikachu") {
            return HttpResponse.json({ error: "not found" }, { status: 404 });
          }

          return HttpResponse.json(pikachuDetails);
        }),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await Promise.all([
      expect(canvas.getByText("Loading details...")).toBeInTheDocument(),
      expect(canvas.getByRole("button", { name: "Back" })).toBeEnabled(),
    ]);

    await waitFor(() => {
      expect(canvas.getByText("Pikachu")).toBeInTheDocument();
      expect(canvas.queryByText("Loading details...")).not.toBeInTheDocument();
    });

    await Promise.all([
      expect(canvas.getByText("electric | small")).toBeInTheDocument(),
      expect(
        canvas.getByText("Height: 4 dm | Weight: 60 hg"),
      ).toBeInTheDocument(),
      expect(canvas.getByText("static, lightning-rod")).toBeInTheDocument(),
      expect(canvas.queryByRole("alert")).not.toBeInTheDocument(),
    ]);
  },
};

export const DetailsError: Story = {
  render: () => {
    prepareWizardStoryState({ selectedPokemonName: "pikachu" });
    return <WizardStoryHarness initialPath="/wizard/step-2" />;
  },
  parameters: {
    docs: {
      description: {
        story:
          "Failure flow where details loading returns an error and the translated details error message is rendered.",
      },
    },
    msw: {
      handlers: [
        http.get(`${API_BASE_URL}/pokemon/:name`, async () => {
          await delay(80);
          return HttpResponse.json({ error: "server failed" }, { status: 500 });
        }),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(() => {
      expect(canvas.getByRole("alert")).toHaveTextContent(
        "Could not load Pokemon details.",
      );
    });

    await Promise.all([
      expect(canvas.queryByText("Loading details...")).not.toBeInTheDocument(),
      expect(canvas.queryByText("Pikachu")).not.toBeInTheDocument(),
    ]);
  },
};
