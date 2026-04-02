import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { WizardNavigation } from "./wizard-navigation";

describe("WizardNavigation", () => {
  it("hides the back button when showBack is false", () => {
    render(<WizardNavigation canGoNext onNext={vi.fn()} showBack={false} />);

    expect(
      screen.queryByRole("button", { name: "Back" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Next Step" }),
    ).toBeInTheDocument();
  });

  it("renders the back button by default", () => {
    render(<WizardNavigation canGoNext onBack={vi.fn()} onNext={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
  });
});
