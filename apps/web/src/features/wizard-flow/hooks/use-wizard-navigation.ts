import { useNavigate } from "@tanstack/react-router";

import { useWizardFlowStore } from "../store/wizard-flow-store";

export function useWizardNavigation() {
  const navigate = useNavigate();
  const selectedPokemonName = useWizardFlowStore(
    (state) => state.selectedPokemonName,
  );

  async function goNext() {
    if (!selectedPokemonName) {
      return { ok: false, errorKey: "errors.navigationSelectPokemon" as const };
    }

    await navigate({ to: "/wizard/step-2" });
    return { ok: true as const };
  }

  async function goBack() {
    await navigate({ to: "/wizard/step-1" });
  }

  return {
    canGoNext: Boolean(selectedPokemonName),
    goNext,
    goBack,
  };
}
