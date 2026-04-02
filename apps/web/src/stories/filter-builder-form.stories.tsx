import type { Meta, StoryObj } from "@storybook/react";
import { FilterCriteria, PokemonSize } from "@pokemon-wizard/shared";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { FilterBuilderForm } from "@features/pokemon-filters";
import { useFilterValidation } from "@features/pokemon-filters/hooks/use-filter-validation";

type StatefulHarnessProps = {
  initialFilterName: string;
  initialCriteria: FilterCriteria;
  types: string[];
  onFilterNameChange: (value: string) => void;
  onTypeChange: (value?: string) => void;
  onSizeChange: (value?: PokemonSize) => void;
  onSaveNew: () => void;
  onResetCurrentFilter: () => void;
};

function StatefulFilterBuilderFormHarness({
  initialFilterName,
  initialCriteria,
  types,
  onFilterNameChange,
  onTypeChange,
  onSizeChange,
  onSaveNew,
  onResetCurrentFilter,
}: StatefulHarnessProps) {
  const [filterName, setFilterName] = useState(initialFilterName);
  const [criteria, setCriteria] = useState<FilterCriteria>({
    ...initialCriteria,
  });
  const { validateFilterDraft } = useFilterValidation();
  const { t } = useTranslation();

  const validation = validateFilterDraft(filterName, criteria);
  const validationError = validation.valid
    ? undefined
    : t(validation.errorKey ?? "errors.invalidFilter");

  return (
    <FilterBuilderForm
      filterName={filterName}
      criteria={criteria}
      types={types}
      canSave={validation.valid}
      validationError={validationError}
      onFilterNameChange={(value) => {
        setFilterName(value);
        onFilterNameChange(value);
      }}
      onTypeChange={(value) => {
        setCriteria((current) => ({ ...current, type: value || undefined }));
        onTypeChange(value);
      }}
      onSizeChange={(value) => {
        setCriteria((current) => ({ ...current, size: value || undefined }));
        onSizeChange(value);
      }}
      onSaveNew={onSaveNew}
      onResetCurrentFilter={() => {
        setFilterName("");
        setCriteria({});
        onResetCurrentFilter();
      }}
    />
  );
}

const meta = {
  title: "Wizard/FilterBuilderForm",
  component: FilterBuilderForm,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Collects a filter name and criteria for Pokemon search. The component controls save availability from validation state and exposes explicit callbacks for field updates, reset, and save actions.",
      },
    },
  },
  argTypes: {
    filterName: {
      description: "Current filter draft name shown in the input.",
      control: "text",
      table: { category: "State" },
    },
    criteria: {
      description: "Current filter draft criteria (type/size).",
      control: "object",
      table: { category: "State" },
    },
    types: {
      description: "Available Pokemon types shown in the type select.",
      control: "object",
      table: { category: "State" },
    },
    canSave: {
      description: "Enables or disables the save button.",
      control: "boolean",
      table: { category: "State" },
    },
    validationError: {
      description: "Inline validation message shown below form controls.",
      control: "text",
      table: { category: "State" },
    },
    onFilterNameChange: {
      description: "Called when the filter name input changes.",
      control: false,
      table: { category: "Callbacks" },
    },
    onTypeChange: {
      description: "Called when the type select changes.",
      control: false,
      table: { category: "Callbacks" },
    },
    onSizeChange: {
      description: "Called when the size select changes.",
      control: false,
      table: { category: "Callbacks" },
    },
    onSaveNew: {
      description: "Called when the user clicks Save New Filter.",
      control: false,
      table: { category: "Callbacks" },
    },
    onResetCurrentFilter: {
      description: "Called when the user clicks Reset Current Filter.",
      control: false,
      table: { category: "Callbacks" },
    },
  },
  args: {
    filterName: "Electric Picks",
    criteria: { type: "electric", size: "small" },
    types: ["electric", "fire", "water", "grass"],
    canSave: true,
    onFilterNameChange: fn(),
    onTypeChange: fn(),
    onSizeChange: fn(),
    onSaveNew: fn(),
    onResetCurrentFilter: fn(),
  },
} satisfies Meta<typeof FilterBuilderForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    criteria: {
      type: "electric",
      size: "large",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Baseline valid state showing all controls populated and callback wiring through direct user interactions.",
      },
    },
  },

  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await Promise.all([
      expect(canvas.getByLabelText("Filter Name")).toBeInTheDocument(),
      expect(canvas.getByLabelText("Type")).toBeInTheDocument(),
      expect(canvas.getByLabelText("Size")).toBeInTheDocument(),
    ]);

    await userEvent.type(canvas.getByLabelText("Filter Name"), "!");
    await userEvent.selectOptions(canvas.getByLabelText("Type"), "water");
    await userEvent.selectOptions(canvas.getByLabelText("Size"), "large");
    await userEvent.click(
      canvas.getByRole("button", { name: "Reset Current Filter" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Save New Filter" }),
    );

    await Promise.all([
      expect(args.onFilterNameChange).toHaveBeenCalled(),
      expect(args.onTypeChange).toHaveBeenCalledWith("water"),
      expect(args.onSizeChange).toHaveBeenCalledWith("large"),
      expect(args.onResetCurrentFilter).toHaveBeenCalled(),
      expect(args.onSaveNew).toHaveBeenCalled(),
    ]);
  },
};

export const EmptyUnselectedValidation: Story = {
  render: (args) => (
    <StatefulFilterBuilderFormHarness
      initialFilterName=""
      initialCriteria={{}}
      types={args.types}
      onFilterNameChange={args.onFilterNameChange}
      onTypeChange={args.onTypeChange}
      onSizeChange={args.onSizeChange}
      onSaveNew={args.onSaveNew}
      onResetCurrentFilter={args.onResetCurrentFilter}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Starts with an empty draft and demonstrates validation transitions from invalid/disabled to valid/enabled.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const filterNameInput = canvas.getByLabelText("Filter Name");
    const typeSelect = canvas.getByLabelText("Type");
    const sizeSelect = canvas.getByLabelText("Size");
    const saveButton = canvas.getByRole("button", { name: "Save New Filter" });

    await Promise.all([
      expect(filterNameInput).toHaveValue(""),
      expect(typeSelect).toHaveValue(""),
      expect(sizeSelect).toHaveValue(""),
      expect(saveButton).toBeDisabled(),
      expect(canvas.getByRole("alert")).toHaveTextContent(
        /Filter name must be at least 2 characters.|Select at least one filter criterion./,
      ),
    ]);

    await userEvent.type(filterNameInput, "Water Team");
    await userEvent.selectOptions(typeSelect, "water");

    await waitFor(() => {
      expect(saveButton).toBeEnabled();
      expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
    });

    await Promise.all([
      expect(args.onFilterNameChange).toHaveBeenCalled(),
      expect(args.onTypeChange).toHaveBeenCalledWith("water"),
    ]);
  },
};

export const ResetClearsFields: Story = {
  render: (args) => (
    <StatefulFilterBuilderFormHarness
      initialFilterName="Starter Filter"
      initialCriteria={{ type: "fire", size: "medium" }}
      types={args.types}
      onFilterNameChange={args.onFilterNameChange}
      onTypeChange={args.onTypeChange}
      onSizeChange={args.onSizeChange}
      onSaveNew={args.onSaveNew}
      onResetCurrentFilter={args.onResetCurrentFilter}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Shows reset behavior from a prefilled valid draft and verifies fields return to empty with save disabled.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const filterNameInput = canvas.getByLabelText("Filter Name");
    const typeSelect = canvas.getByLabelText("Type");
    const sizeSelect = canvas.getByLabelText("Size");
    const saveButton = canvas.getByRole("button", { name: "Save New Filter" });
    const resetButton = canvas.getByRole("button", {
      name: "Reset Current Filter",
    });

    await Promise.all([
      expect(filterNameInput).toHaveValue("Starter Filter"),
      expect(typeSelect).toHaveValue("fire"),
      expect(sizeSelect).toHaveValue("medium"),
      expect(saveButton).toBeEnabled(),
    ]);

    await userEvent.click(resetButton);

    await waitFor(() => {
      expect(filterNameInput).toHaveValue("");
      expect(typeSelect).toHaveValue("");
      expect(sizeSelect).toHaveValue("");
      expect(saveButton).toBeDisabled();
    });

    await Promise.all([expect(args.onResetCurrentFilter).toHaveBeenCalled()]);
  },
};
