import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FilterBuilderForm } from "./filter-builder-form";

describe("FilterBuilderForm", () => {
  it("renders and triggers reset current filter action", async () => {
    const onResetCurrentFilter = vi.fn();

    render(
      <FilterBuilderForm
        filterName="Working Draft"
        criteria={{ type: "fire", size: "small" }}
        types={["fire", "water"]}
        canSave
        onFilterNameChange={vi.fn()}
        onTypeChange={vi.fn()}
        onSizeChange={vi.fn()}
        onSaveNew={vi.fn()}
        onResetCurrentFilter={onResetCurrentFilter}
      />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Reset Current Filter" }),
    );

    expect(onResetCurrentFilter).toHaveBeenCalledTimes(1);
  });
});
