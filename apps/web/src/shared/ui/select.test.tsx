import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Select } from "@shared/ui/select";

describe("Select", () => {
  it("renders as combobox with custom chevron icon", () => {
    const { container } = render(
      <Select aria-label="Pokemon type">
        <option value="">Select type</option>
        <option value="fire">fire</option>
      </Select>,
    );

    expect(
      screen.getByRole("combobox", { name: "Pokemon type" }),
    ).toBeInTheDocument();
    expect(
      container.querySelector("[data-slot='select-chevron']"),
    ).toBeInTheDocument();
  });
});
