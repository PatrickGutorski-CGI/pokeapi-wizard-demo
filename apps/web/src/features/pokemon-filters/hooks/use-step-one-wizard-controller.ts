import { useMemo, useState } from "react";
import {
  FilterCriteria,
  PokemonListItem,
  PokemonSize,
} from "@pokemon-wizard/shared";

import { useWizardFlowStore, useWizardNavigation } from "@features/wizard-flow";

import { usePokemonFiltersStore } from "../store/pokemon-filters-store";
import { useFilterValidation } from "./use-filter-validation";
import {
  usePokemonSearch,
  usePokemonTypes,
  WIZARD_PAGE_SIZE,
} from "./use-pokemon-search";
import { useSavedFilters } from "./use-saved-filters";

function sanitizeCriteria(criteria: FilterCriteria): FilterCriteria {
  return {
    type: criteria.type || undefined,
    size: criteria.size || undefined,
  };
}

function formatPokemonName(name: string): string {
  return name
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

type SelectedPokemonSummary = {
  displayName: PokemonListItem["displayName"];
  types: PokemonListItem["types"];
  size?: PokemonListItem["size"];
};

export function useStepOneWizardController() {
  const draft = usePokemonFiltersStore((state) => state.activeFilterDraft);
  const updateFilterName = usePokemonFiltersStore(
    (state) => state.updateFilterName,
  );
  const updateFilterCriteria = usePokemonFiltersStore(
    (state) => state.updateFilterCriteria,
  );
  const resetCurrentFilterDraft = usePokemonFiltersStore(
    (state) => state.resetCurrentFilterDraft,
  );

  const selectedPokemonName = useWizardFlowStore(
    (state) => state.selectedPokemonName,
  );
  const setSelectedPokemonName = useWizardFlowStore(
    (state) => state.setSelectedPokemonName,
  );

  const {
    savedFilters,
    createNewFilter,
    loadExistingFilter,
    copyExistingFilter,
  } = useSavedFilters();

  const { validateCriteria, validateFilterDraft } = useFilterValidation();
  const { goNext, canGoNext } = useWizardNavigation();

  const [selectedSavedFilterId, setSelectedSavedFilterId] = useState("");
  const [cursor, setCursor] = useState(0);
  const [validationErrorKey, setValidationErrorKey] = useState<string>();

  const pokemonTypesQuery = usePokemonTypes();
  const searchQuery = usePokemonSearch(
    draft.criteria,
    cursor,
    WIZARD_PAGE_SIZE,
  );

  const criteriaValidation = useMemo(
    () => validateCriteria(draft.criteria),
    [draft.criteria, validateCriteria],
  );
  const saveValidation = useMemo(
    () => validateFilterDraft(draft.name, draft.criteria),
    [draft.name, draft.criteria, validateFilterDraft],
  );

  const hasCriteria = Boolean(draft.criteria.type || draft.criteria.size);
  const searchIsInitialLoading =
    hasCriteria && searchQuery.isPending && !searchQuery.data;
  const searchIsPageFetching =
    hasCriteria && searchQuery.isFetching && !searchIsInitialLoading;
  const searchErrorKey =
    hasCriteria && searchQuery.error ? "errors.searchFailed" : undefined;
  const searchItems = useMemo(
    () => (hasCriteria ? (searchQuery.data?.items ?? []) : []),
    [hasCriteria, searchQuery.data?.items],
  );
  const searchHasMore = useMemo(
    () => (hasCriteria ? (searchQuery.data?.hasMore ?? false) : false),
    [hasCriteria, searchQuery.data?.hasMore],
  );

  const selectedPokemonSummary = useMemo<SelectedPokemonSummary | null>(() => {
    if (!selectedPokemonName) {
      return null;
    }

    const selectedFromPage = searchItems.find(
      (item) => item.name === selectedPokemonName,
    );

    if (selectedFromPage) {
      return {
        displayName: selectedFromPage.displayName,
        types: selectedFromPage.types,
        size: selectedFromPage.size,
      };
    }

    return {
      displayName: formatPokemonName(selectedPokemonName),
      types: [],
      size: undefined,
    };
  }, [searchItems, selectedPokemonName]);
  const typeErrorKey = pokemonTypesQuery.error
    ? "errors.typesLoadFailed"
    : undefined;

  function handleTypeChange(value?: string) {
    updateFilterCriteria(
      sanitizeCriteria({
        ...draft.criteria,
        type: value,
      }),
    );

    setCursor(0);
    setSelectedPokemonName(null);
    setValidationErrorKey(undefined);
  }

  function handleSizeChange(value?: PokemonSize) {
    updateFilterCriteria(
      sanitizeCriteria({
        ...draft.criteria,
        size: value,
      }),
    );

    setCursor(0);
    setSelectedPokemonName(null);
    setValidationErrorKey(undefined);
  }

  function handleSaveNewFilter() {
    if (!saveValidation.valid) {
      setValidationErrorKey(saveValidation.errorKey);
      return;
    }

    const result = createNewFilter(draft.name, draft.criteria);
    setValidationErrorKey(result.ok ? undefined : result.errorKey);
  }

  function handleReuseFilter() {
    if (!selectedSavedFilterId) {
      setValidationErrorKey("errors.savedFilterRequired");
      return;
    }

    const result = loadExistingFilter(selectedSavedFilterId);
    if (result.ok) {
      setCursor(0);
      setSelectedPokemonName(null);
    }

    setValidationErrorKey(result.ok ? undefined : result.errorKey);
  }

  function handleCopyFilter() {
    if (!selectedSavedFilterId) {
      setValidationErrorKey("errors.savedFilterRequired");
      return;
    }

    const result = copyExistingFilter(selectedSavedFilterId);
    if (result.ok) {
      setCursor(0);
      setSelectedPokemonName(null);
    }

    setValidationErrorKey(result.ok ? undefined : result.errorKey);
  }

  function handleSelectPokemon(name: string) {
    setSelectedPokemonName(name);
    setValidationErrorKey(undefined);
  }

  function handleFilterNameChange(name: string) {
    updateFilterName(name);
    setValidationErrorKey(undefined);
  }

  function handleResetCurrentFilter() {
    resetCurrentFilterDraft();
    setCursor(0);
    setSelectedPokemonName(null);
    setSelectedSavedFilterId("");
    setValidationErrorKey(undefined);
  }

  function handlePreviousPage() {
    setCursor((value) => Math.max(0, value - WIZARD_PAGE_SIZE));
  }

  function handleNextPage() {
    if (!searchQuery.data?.nextCursor) {
      return;
    }

    setCursor(searchQuery.data.nextCursor);
  }

  async function handleGoNext() {
    const result = await goNext();
    if (!result.ok) {
      setValidationErrorKey(result.errorKey);
      return;
    }

    setValidationErrorKey(undefined);
  }

  return {
    draft,
    savedFilters,
    selectedSavedFilterId,
    selectedPokemonName,
    validationErrorKey,
    hasCriteria,
    criteriaValidation,
    canSaveFilter: saveValidation.valid,
    cursor,
    canGoNext,
    pokemonTypes: pokemonTypesQuery.data?.types ?? [],
    typeErrorKey,
    searchItems,
    searchIsInitialLoading,
    searchIsPageFetching,
    searchErrorKey,
    searchHasMore,
    selectedPokemonSummary,
    setSelectedSavedFilterId,
    handleFilterNameChange,
    handleResetCurrentFilter,
    handleTypeChange,
    handleSizeChange,
    handleSaveNewFilter,
    handleReuseFilter,
    handleCopyFilter,
    handleSelectPokemon,
    handlePreviousPage,
    handleNextPage,
    handleGoNext,
  };
}
