import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RootLayout } from "@app/routes/root-layout";

let pathname = "/wizard/step-1";

vi.mock("@tanstack/react-router", () => ({
  Outlet: () => <div data-testid="layout-outlet" />,
  useRouterState: ({
    select,
  }: {
    select: (state: { location: { pathname: string } }) => string;
  }) => select({ location: { pathname } }),
}));

describe("RootLayout", () => {
  beforeEach(() => {
    pathname = "/wizard/step-1";
  });

  it("marks step 1 as current on the step 1 route", () => {
    pathname = "/wizard/step-1";

    render(<RootLayout />);

    expect(screen.getByLabelText("Wizard steps")).toBeInTheDocument();
    expect(screen.getByText("Step 1: Filter & Select")).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("Step 2: Details")).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("marks step 2 as current on the step 2 route", () => {
    pathname = "/wizard/step-2";

    render(<RootLayout />);

    expect(screen.getByLabelText("Wizard steps")).toBeInTheDocument();
    expect(screen.getByText("Step 2: Details")).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("Step 1: Filter & Select")).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("hides wizard step indicator outside wizard routes", () => {
    pathname = "/";

    render(<RootLayout />);

    expect(screen.queryByLabelText("Wizard steps")).not.toBeInTheDocument();
  });
});
