import { useTranslation } from "react-i18next";

import {
  useWizardNavigation,
  useWizardFlowStore,
  WizardNavigation,
} from "@features/wizard-flow";

import { usePokemonDetails } from "../hooks/use-pokemon-details";
import { PokemonDetailsCard } from "./pokemon-details-card";

export function StepTwoWizardPage() {
  const { t } = useTranslation();
  const selectedPokemonName = useWizardFlowStore(
    (state) => state.selectedPokemonName,
  );
  const { goBack } = useWizardNavigation();
  const detailsQuery = usePokemonDetails(selectedPokemonName);

  const detailsError =
    !detailsQuery.data && detailsQuery.error
      ? t("errors.detailsLoadFailed")
      : undefined;

  return (
    <section className="space-y-4">
      <PokemonDetailsCard
        pokemon={detailsQuery.data ?? null}
        isLoading={detailsQuery.isPending}
        error={detailsError}
      />
      <WizardNavigation canGoNext={false} onBack={goBack} showNext={false} />
    </section>
  );
}
