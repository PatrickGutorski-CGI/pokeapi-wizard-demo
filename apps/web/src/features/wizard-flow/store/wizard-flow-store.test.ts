import { beforeEach, describe, expect, it } from "vitest";

import { useWizardFlowStore } from "./wizard-flow-store";

describe("useWizardFlowStore", () => {
  beforeEach(() => {
    useWizardFlowStore.getState().resetAll();
  });

  it("updates selected pokemon", () => {
    useWizardFlowStore.getState().setSelectedPokemonName("pikachu");

    expect(useWizardFlowStore.getState().selectedPokemonName).toBe("pikachu");
  });

  it("resets flow state", () => {
    useWizardFlowStore.getState().setSelectedPokemonName("squirtle");

    useWizardFlowStore.getState().resetAll();

    expect(useWizardFlowStore.getState().selectedPokemonName).toBeNull();
  });
});
