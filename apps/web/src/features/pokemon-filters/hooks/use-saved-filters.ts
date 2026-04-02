import { useCallback } from "react";
import { FilterCriteria } from "@pokemon-wizard/shared";

import { usePokemonFiltersStore } from "../store/pokemon-filters-store";
import { useFilterValidation } from "./use-filter-validation";

interface MutationResult {
  ok: boolean;
  errorKey?: string;
}

export function useSavedFilters() {
  const savedFilters = usePokemonFiltersStore((state) => state.savedFilters);
  const createFilter = usePokemonFiltersStore((state) => state.createFilter);
  const loadFilter = usePokemonFiltersStore((state) => state.loadFilter);
  const prepareCopiedFilterDraft = usePokemonFiltersStore((state) => state.prepareCopiedFilterDraft);
  const { validateFilterDraft } = useFilterValidation();

  const createNewFilter = useCallback(
    (name: string, criteria: FilterCriteria): MutationResult => {
      const validation = validateFilterDraft(name, criteria);
      if (!validation.valid) {
        return { ok: false, errorKey: validation.errorKey };
      }

      createFilter({ name, criteria });
      return { ok: true };
    },
    [createFilter, validateFilterDraft],
  );

  const loadExistingFilter = useCallback(
    (id: string): MutationResult => {
      const loaded = loadFilter(id);
      if (!loaded) {
        return { ok: false, errorKey: "errors.filterNotFound" };
      }

      return { ok: true };
    },
    [loadFilter],
  );

  const copyExistingFilter = useCallback(
    (id: string): MutationResult => {
      const copied = prepareCopiedFilterDraft(id);
      if (!copied) {
        return { ok: false, errorKey: "errors.filterNotFound" };
      }

      return { ok: true };
    },
    [prepareCopiedFilterDraft],
  );

  return {
    savedFilters,
    createNewFilter,
    loadExistingFilter,
    copyExistingFilter,
  };
}
