import { useTranslation } from "react-i18next";

import { WizardNavigation } from "@features/wizard-flow";

import { FilterBuilderForm } from "./filter-builder-form";
import { PokemonResultsList } from "./pokemon-results-list";
import { SavedFilterSelector } from "./saved-filter-selector";
import { SelectedPokemonCard } from "./selected-pokemon-card";
import { useStepOneWizardController } from "../hooks/use-step-one-wizard-controller";

export function StepOneWizardPage() {
  const { t } = useTranslation();
  const controller = useStepOneWizardController();

  const validationError = controller.validationErrorKey
    ? t(controller.validationErrorKey)
    : undefined;
  const typeError = controller.typeErrorKey
    ? t(controller.typeErrorKey)
    : undefined;
  const searchError = controller.searchErrorKey
    ? t(controller.searchErrorKey)
    : undefined;
  const criteriaError =
    controller.hasCriteria && !controller.criteriaValidation.valid
      ? t(controller.criteriaValidation.errorKey ?? "errors.invalidCriteria")
      : undefined;

  return (
    <section className="space-y-4 lg:flex lg:min-h-[calc(100dvh-18rem)] lg:flex-col">
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:items-stretch">
        <div className="space-y-4 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-1">
          <FilterBuilderForm
            filterName={controller.draft.name}
            criteria={controller.draft.criteria}
            types={controller.pokemonTypes}
            canSave={controller.canSaveFilter}
            validationError={validationError}
            onFilterNameChange={controller.handleFilterNameChange}
            onTypeChange={controller.handleTypeChange}
            onSizeChange={controller.handleSizeChange}
            onSaveNew={controller.handleSaveNewFilter}
            onResetCurrentFilter={controller.handleResetCurrentFilter}
          />
          <SavedFilterSelector
            savedFilters={controller.savedFilters}
            selectedFilterId={controller.selectedSavedFilterId}
            validationError={typeError}
            onSelectFilter={controller.setSelectedSavedFilterId}
            onReuseFilter={controller.handleReuseFilter}
            onCopyFilter={controller.handleCopyFilter}
          />
          {!controller.hasCriteria ? (
            <p className="text-sm text-muted-foreground">
              {t("wizard.step1.hintSelectCriteria")}
            </p>
          ) : null}
          {criteriaError ? (
            <p className="text-sm text-destructive">{criteriaError}</p>
          ) : null}
        </div>
        <div className="space-y-4 lg:col-span-7 lg:flex lg:min-h-0 lg:h-full lg:flex-col">
          <PokemonResultsList
            items={controller.searchItems}
            selectedPokemonName={controller.selectedPokemonName}
            isInitialLoading={controller.searchIsInitialLoading}
            isPageFetching={controller.searchIsPageFetching}
            error={searchError}
            cursor={controller.cursor}
            hasMore={controller.searchHasMore}
            onSelect={controller.handleSelectPokemon}
            onPreviousPage={controller.handlePreviousPage}
            onNextPage={controller.handleNextPage}
            className="lg:min-h-0 lg:flex-1"
          />
          <div className="lg:shrink-0">
            <SelectedPokemonCard
              selectedPokemon={controller.selectedPokemonSummary}
            />
          </div>
        </div>
      </div>
      <WizardNavigation
        canGoNext={controller.canGoNext}
        validationError={validationError}
        onNext={controller.handleGoNext}
        showBack={false}
      />
    </section>
  );
}
