import type { Meta, StoryObj } from "@storybook/react";
import { SearchPokemonResponse } from "@pokemon-wizard/shared";
import { http, HttpResponse } from "msw";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { StepOneWizardPage } from "@features/pokemon-filters";

import { prepareWizardStoryState, WizardStoryHarness } from "./wizard-story-harness";

const API_BASE_URL = "http://localhost:3001/api";

const electricResults: SearchPokemonResponse = {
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

const meta = {
  title: "Wizard/Pages/StepOneWizardPage",
  component: StepOneWizardPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Full step-one wizard screen combining filter building, saved filters, result selection, and next-step navigation. This story renders through a test harness and uses MSW-backed API responses.",
      },
    },
  },
} satisfies Meta<typeof StepOneWizardPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  render: () => {
    prepareWizardStoryState();
    return <WizardStoryHarness initialPath="/wizard/step-1" />;
  },
  parameters: {
    docs: {
      description: {
        story:
          "Successful end-to-end step-one interaction flow with mocked types/search data and enabled next-step navigation after selection.",
      },
    },
    msw: {
      handlers: [
        http.get(`${API_BASE_URL}/types`, () =>
          HttpResponse.json({
            types: ["electric", "fire", "water", "grass"],
          }),
        ),
        http.get(`${API_BASE_URL}/pokemon`, ({ request }) => {
          const url = new URL(request.url);
          const type = url.searchParams.get("type");

          if (type === "electric") {
            return HttpResponse.json(electricResults);
          }

          return HttpResponse.json({
            items: [],
            cursor: 0,
            nextCursor: null,
            total: 0,
            hasMore: false,
          });
        }),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nextButton = canvas.getByRole("button", { name: "Next Step" });

    await Promise.all([
      expect(
        canvas.getByText("Select at least one criterion to query Pokemon."),
      ).toBeInTheDocument(),
      expect(nextButton).toBeDisabled(),
    ]);

    await waitFor(() => {
      expect(canvas.getByRole("option", { name: "electric" })).toBeInTheDocument();
    });

    await userEvent.selectOptions(canvas.getByLabelText("Type"), "electric");

    await waitFor(() => {
      expect(canvas.getByRole("button", { name: /pikachu/i })).toBeInTheDocument();
    });

    await userEvent.click(canvas.getByRole("button", { name: /pikachu/i }));

    await waitFor(() => {
      expect(canvas.queryByText("No Pokemon selected yet.")).not.toBeInTheDocument();
      expect(nextButton).toBeEnabled();
    });
  },
};

export const SearchError: Story = {
  render: () => {
    prepareWizardStoryState();
    return <WizardStoryHarness initialPath="/wizard/step-1" />;
  },
  parameters: {
    docs: {
      description: {
        story:
          "Error state where the search request fails and the translated search error is shown to the user.",
      },
    },
    msw: {
      handlers: [
        http.get(`${API_BASE_URL}/types`, () =>
          HttpResponse.json({
            types: ["electric", "fire", "water", "grass"],
          }),
        ),
        http.get(`${API_BASE_URL}/pokemon`, () =>
          HttpResponse.json({ error: "server failed" }, { status: 500 }),
        ),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nextButton = canvas.getByRole("button", { name: "Next Step" });

    await waitFor(() => {
      expect(canvas.getByRole("option", { name: "electric" })).toBeInTheDocument();
    });

    await userEvent.selectOptions(canvas.getByLabelText("Type"), "electric");

    await waitFor(() => {
      expect(canvas.getByRole("alert")).toHaveTextContent(
        "Could not load Pokemon results.",
      );
    });

    await Promise.all([expect(nextButton).toBeDisabled()]);
  },
};
